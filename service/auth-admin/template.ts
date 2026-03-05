import { resolve } from "node:path";
import { Options, compileFile } from "pug";

const compileFileOptions: Options = {
  basedir: resolve(__dirname, './template'),
}

// Paths to document template files
const dashboardDocumentTemplatePath = resolve(__dirname, './template/document/dashboard.pug');
const forbiddenDocumentTemplatePath = resolve(__dirname, './template/document/forbidden.pug');
const notFoundDocumentTemplatePath = resolve(__dirname, './template/document/not-found.pug');
const unrecoverableDocumentTemplatePath = resolve(__dirname, './template/document/unrecoverable.pug');

// Compiled document template files
export const dashboardDocumentTemplate = compileFile(dashboardDocumentTemplatePath, compileFileOptions);
export const forbiddenDocumentTemplate = compileFile(forbiddenDocumentTemplatePath, compileFileOptions);
export const notFoundDocumentTemplate = compileFile(notFoundDocumentTemplatePath, compileFileOptions);
export const unrecoverableDocumentTemplate = compileFile(unrecoverableDocumentTemplatePath, compileFileOptions);
