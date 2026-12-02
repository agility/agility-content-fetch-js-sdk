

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
		this.name = 'FetchApiError';
		this.url = url;
		this.status = status;
		if (cause !== undefined) (this as any).cause = cause;
	}
}

export class URIError extends Error {
	constructor(message?: string, asserter = undefined) {
		super(message);
		Error.captureStackTrace?.(this, asserter || this.constructor);
	}
}
