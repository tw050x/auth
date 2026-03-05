import { resolve } from "node:path";
import { Options, compileFile } from "pug";

const compileFileOptions: Options = {
  basedir: resolve(__dirname, './template'),
}

// Paths to document template files
const indexDocumentTemplatePath = resolve(__dirname, './template/document/index.pug');
const loginDocumentTemplatePath = resolve(__dirname, './template/document/login.pug');
const unrecoverableDocumentTemplatePath = resolve(__dirname, './template/document/unrecoverable.pug');

// Paths to partial template files
const loginFormPartialTemplatePath = resolve(__dirname, './template/partial/form/login.pug');
const invalidNoncePartialTemplatePath = resolve(__dirname, './template/partial/error/invalid-nonce.pug');
const invalidReturnUrlPartialTemplatePath = resolve(__dirname, './template/partial/error/invalid-return-url.pug');
const unknownErrorPartialTemplatePath = resolve(__dirname, './template/partial/error/unknown.pug');

// Compiled document template files
export const indexDocumentTemplate = compileFile(indexDocumentTemplatePath, compileFileOptions);
export const loginDocumentTemplate = compileFile(loginDocumentTemplatePath, compileFileOptions);
export const unrecoverableDocumentTemplate = compileFile(unrecoverableDocumentTemplatePath, compileFileOptions);

// Compiled partial template files
export const loginFormPartialTemplate = compileFile(loginFormPartialTemplatePath, compileFileOptions);
export const invalidNoncePartialTemplate = compileFile(invalidNoncePartialTemplatePath, compileFileOptions);
export const invalidReturnUrlPartialTemplate = compileFile(invalidReturnUrlPartialTemplatePath, compileFileOptions);
export const unknownErrorPartialTemplate = compileFile(unknownErrorPartialTemplatePath, compileFileOptions);
