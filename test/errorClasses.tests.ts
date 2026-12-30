import { readFileSync } from 'fs';
import { join } from 'path';
import * as ts from 'typescript';
import type * as Types from '../dist';

// The error classes as an app gets them: from the built files, from two installed copies, and compiled to ES5.
const dist = (file: string) => join(__dirname, '../dist', file);

type Sdk = typeof Types;

/** Runs a built file as a new copy of the package. */
const load = (code: string): Sdk => {
    const module = { exports: {} as Sdk };
    new Function('module', 'exports', 'require', code)(module, module.exports, require);
    return module.exports;
};

const node = readFileSync(dist('node.js'), 'utf8');
const browser = readFileSync(dist('browser.js'), 'utf8');
const toEs5 = (code: string) => `"use strict";\n${ts.transpileModule(code, {
    compilerOptions: { target: ts.ScriptTarget.ES5, module: ts.ModuleKind.CommonJS },
}).outputText}`;

describe('error classes:', () => {
    const realFetch = global.fetch;
    let status: number;

    beforeEach(() => {
        status = 409;
        global.fetch = jest.fn(async () => new Response('{"error":"refused"}', { status })) as any;
    });
    afterEach(() => { global.fetch = realFetch; });

    const thrownBy = (sdk: Sdk, throwOnError: boolean): Promise<any> =>
        sdk.getApi({ guid: 'some-guid-u', apiKey: 'some-access-token', logLevel: 'silent', throwOnError })
            .getContentItem({ contentID: 1, locale: 'en-us' })
            .then((value) => { throw new Error(`returned ${value}`); }, (e) => e);

    describe.each([false, true])('two copies, throwOnError: %s', (throwOnError) => {
        const a = load(node);
        const b = load(node);

        it("instanceof AgilityDataModelError matches the other copy's error", async () => {
            expect(a.AgilityDataModelError).not.toBe(b.AgilityDataModelError);
            const err = await thrownBy(b, throwOnError);
            expect(err.name).toBe(throwOnError ? 'FetchApiError' : 'AgilityDataModelError');
            expect(err instanceof b.AgilityDataModelError).toBe(true);
            expect(err instanceof b.FetchApiError).toBe(true);
            expect(err instanceof a.AgilityDataModelError).toBe(true);
            // FetchApiError is an ordinary class: it matches its own copy's errors only
            expect(err instanceof a.FetchApiError).toBe(false);
        });

        it('a subclass matches only its own instances', async () => {
            // this file compiles to ES5, which can't extend a native class, so make the subclass at run time
            const Mine = new Function('Base', 'return class Mine extends Base {}')(a.AgilityDataModelError);
            const mine = new Mine('refused', 'https://example.com');
            expect(mine instanceof Mine).toBe(true);
            expect(mine instanceof a.AgilityDataModelError).toBe(true);
            expect(mine instanceof b.AgilityDataModelError).toBe(true);
            expect(mine instanceof a.FetchApiError).toBe(true);
            expect(await thrownBy(a, throwOnError) instanceof Mine).toBe(false);
            expect(await thrownBy(b, throwOnError) instanceof Mine).toBe(false);
        });
    });

    it("instanceof AgilityDataModelError doesn't match the other copy's error for another status", async () => {
        status = 500;
        const err = await thrownBy(load(node), true);
        expect(err.name).toBe('FetchApiError');
        expect(err instanceof load(node).AgilityDataModelError).toBe(false);
    });

    it('the marker is not listed on the error', async () => {
        const err = await thrownBy(load(node), true);
        const symbols = Object.getOwnPropertySymbols(err);
        expect(symbols).toHaveLength(1);
        expect(Object.prototype.propertyIsEnumerable.call(err, symbols[0])).toBe(false);
    });

    it.each([['node', node], ['browser', browser]])('the %s build loads as strict ES5, and a 409 still throws', async (_name, code) => {
        const es5 = load(toEs5(code));
        for (const throwOnError of [false, true]) {
            const err = await thrownBy(es5, throwOnError);
            expect(err instanceof es5.AgilityDataModelError).toBe(true);
            expect(err instanceof es5.FetchApiError).toBe(true);
            expect(err.status).toBe(409);
        }
    });

    it('the browser build exports both errors, and throws them', async () => {
        const sdk = load(browser);
        const err = await thrownBy(sdk, false);
        expect(err instanceof sdk.AgilityDataModelError).toBe(true);
        expect(err instanceof sdk.FetchApiError).toBe(true);
    });

    it('the types export both errors', () => {
        // ts-jest checks types, so this file doesn't compile if dist/index.d.ts is missing either one
        const describeError = (e: Types.AgilityDataModelError): [string, string, number | undefined] => {
            const base: Types.FetchApiError = e;
            return [e.serverMessage, base.url, base.status];
        };
        const { AgilityDataModelError } = load(node);
        expect(describeError(new AgilityDataModelError('refused', 'https://example.com'))).toEqual(['refused', 'https://example.com', 409]);
    });
});
