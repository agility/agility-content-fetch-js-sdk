

export class EvalError extends Error {
	constructor(message?: string, asserter = undefined) {
		super(message);
		Error.captureStackTrace?.(this, asserter || this.constructor);
	}
}


export class RangeError extends Error {
	constructor(message?: string, asserter = undefined) {
		super(message);
		Error.captureStackTrace?.(this, asserter || this.constructor);
	}
}


export class ReferenceError extends Error {
	constructor(message?: string, asserter = undefined) {
		super(message);
		Error.captureStackTrace?.(this, asserter || this.constructor);
	}
}


export class SyntaxError extends Error {
	constructor(message?: string, asserter = undefined) {
		super(message);
		Error.captureStackTrace?.(this, asserter || this.constructor);
	}
}

export class TypeError extends Error {
	/**
	 * @param {string} message The error message
	 * @param {Function} [asserter] The assertion function that threw the error. Removes stack-trace noise if provided.
	 */
	constructor(message: string, asserter?: any) {
		super(message);
		Error.captureStackTrace?.(this, asserter || this.constructor);
	}
}


/**
 * Thrown by a client created with `throwOnError: true` when a request fails for any
 * reason other than a 404.
 */
export class FetchApiError extends Error {
	/** The HTTP status, or undefined when no response came back (network error, timeout) or the body wasn't JSON. */
	status?: number;
	/** The request URL. */
	url: string;

	constructor(message: string, url: string, status?: number, cause?: unknown) {
		super(message);
		// compiled to ES5, `extends Error` loses the prototype, and then `instanceof` is false
		Object.setPrototypeOf(this, new.target.prototype);
		this.name = 'FetchApiError';
		this.url = url;
		this.status = status;
		if (cause !== undefined) (this as any).cause = cause;
	}
}

// Set on every AgilityDataModelError. Symbol.for is shared by all installed copies of this package, so one
// copy's class recognizes another copy's error, whatever its `name` is.
const dataModelErrorMarker = Symbol.for('@agility/content-fetch:AgilityDataModelError');

/**
 * Thrown by every client, with or without `throwOnError`, when the Fetch API answers 409: 3.x of this
 * package was used with an instance that isn't on the new data model.
 *
 * It has the same fields as the `AgilityDataModelError` of `@agility/nextjs`, and `instanceof` this class is
 * true for that one too, so one check catches both. It is also true for the error of another installed copy
 * of this package.
 *
 * It is a `FetchApiError`. A client created with `throwOnError: true` has always thrown a 409 as one, so
 * there `name` stays "FetchApiError", and code that checks the name (as `@agility/nextjs` does) still works.
 */
export class AgilityDataModelError extends FetchApiError {
	/** The message the API sent. Empty when it sent none. */
	serverMessage: string;

	constructor(serverMessage: string, url: string) {
		// @agility/nextjs reads the server's message from what follows "<url>.", so that has to stay last
		super(
			`AgilityCMS Fetch API: this instance is not on the new data model, and @agility/content-fetch 3.x only works with one that is. ` +
			`For a Classic instance, use the 2.x SDK: npm install @agility/content-fetch@^2. Or upgrade the instance to the new data model. ` +
			`The API answered 409 for ${url}.${serverMessage ? ` ${serverMessage}` : ''}`,
			url,
			409
		);
		this.name = 'AgilityDataModelError';
		this.serverMessage = serverMessage;
		// not enumerable, so it doesn't show up when the error is logged or copied
		Object.defineProperty(this, dataModelErrorMarker, { value: true });
	}
}

// Defined, not assigned: a static method compiled to ES5 is an assignment, and Function.prototype's
// Symbol.hasInstance is read-only, so in strict mode that throws while the package loads.
Object.defineProperty(AgilityDataModelError, Symbol.hasInstance, {
	configurable: true,
	value: function (this: any, error: any): boolean {
		if (Function.prototype[Symbol.hasInstance].call(this, error)) return true;
		// a subclass inherits this function, and matches only its own instances
		if (this !== AgilityDataModelError || !error) return false;
		return error[dataModelErrorMarker] === true || (error instanceof Error && error.name === 'AgilityDataModelError');
	}
});

export class URIError extends Error {
	constructor(message?: string, asserter = undefined) {
		super(message);
		Error.captureStackTrace?.(this, asserter || this.constructor);
	}
}
