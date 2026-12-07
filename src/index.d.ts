export interface Issue { rule: string; severity: 'error' | 'warning'; path: string; message: string; expected?: unknown; actual?: unknown; branch?:string; location?:{line:number;column:number}; guidance?:Guidance|null }
export interface Report { schemaVersion: 1; passed: boolean; errors: number; warnings: number; issues: Issue[]; coverage?:CatalogCoverage|RuntimeCoverage; scope?:ReportScope; suppressed?:SuppressedIssue[];asOf?:string; suite?:SuiteSummary }
export interface Options { digits?: 'persian' | 'any'; ignorePaths?: string[]; messageFormat?: 'auto'|'simple'|'icu'|'lingui'; glossary?:GlossaryEntry[]; consistency?:boolean; htmlPaths?:string[]; suppressions?:Suppression[];asOf?:string }
export function inspectText(value: unknown, path?: string, options?: Options): Issue[];
export function auditCatalog(source: unknown, target: unknown, options?: Options): Report;
export function auditJalali(formatter?: Pick<Intl.DateTimeFormat, 'formatToParts'>): Report;
export function report(issues: Issue[]): Report;

export interface Guidance { title:string; fix:string; fixFa:string }
export function explainRule(rule:string): Guidance | null;
export function explainIssues(issues:Issue[]): (Issue & {guidance:Guidance|null})[];
export function listRules(): (Guidance & {rule:string})[];
export type ContractOperation = 'normalizeDigits' | 'jalaliDate' | 'rialToToman' | 'pluralCategory' | 'normalizeSearch' | 'roundToman' | 'parseJalaliCivil' | 'sortPersian';
export type ContractAdapter = Partial<Record<ContractOperation, (input:any)=>unknown | Promise<unknown>>>;
export const contractCases: readonly Readonly<{id:string;operation:ContractOperation;input:string|number|readonly string[];expected:string}>[];
export const referenceAdapter: Required<ContractAdapter>;
export function inspectContracts(adapter:ContractAdapter, operations?:ContractOperation[]):Promise<{issues:Issue[];executed:string[];planned:number}>;
export interface BrowserOptions { root?:string;direction?:'rtl'|'ltr';language?:string;checkOverflow?:boolean;elements?:{selector:string;direction?:'rtl'|'ltr';noOverflow?:boolean}[] }
export function inspectPage(page:{evaluate:(fn:any,arg:any)=>Promise<any>}, options?:BrowserOptions):Promise<{issues:Issue[];snapshot:unknown}>;

export function auditIcu(source:string,target:string,path?:string,options?:{numericTags?:boolean}):Issue[];
export function compareReports(previous:Report,current:Report):{introduced:Issue[];persisting:Issue[];resolved:Issue[];passed:boolean};
export function toSarif(report:Report,options?:{artifact?:string}):unknown;

export interface GlossaryEntry { id:string;source:string;preferred:string[];forbidden?:string[];paths?:string[];severity?:'warning'|'error' }
export function validateGlossary(rules?:GlossaryEntry[]):GlossaryEntry[];
export function pseudoText<T>(text:T,options?:Pick<Options,'messageFormat'>):T;
export function pseudoCatalog<T>(value:T,options?:Pick<Options,'messageFormat'>):T;
export function parseCatalog(text:string,format?:CatalogFormat,options?:{role?:'source'|'target'}):unknown;
export function detectFormat(path:string):CatalogFormat;

export interface CatalogCoverage {kind:'catalog';total:number;excluded:number;missing:number;wrongType:number;empty:number;checked:number;withErrors:number;withWarnings:number;clean:number;eligible:number;coveragePercent:number|null;cleanPercent:number|null}
export interface RuntimeCoverage {kind:'runtime';planned:number;executed:number;unexecuted:number;failedExecuted:number;passedExecuted:number;coveragePercent:number|null}
export function runtimeCoverage(planned:number,executed:string[],issues:Issue[]):RuntimeCoverage;
export function toHtml(report:Report,options?:{language?:'en'|'fa'}):string;

export type CatalogFormat='json'|'yaml'|'yml'|'po'|'pot'|'xlf'|'xliff'|'php';
export type ScenarioStep={action:'focus'|'tab'|'fill'|'press'|'click'|'expectVisible'|'expectValue'|'expectFocus'|'expectText'|'expectDirection';selector:string;value?:string;reverse?:boolean};
export function inspectScenario(page:any,scenario:{id:string;steps:ScenarioStep[]}):Promise<{issues:Issue[];executed:string[];planned:number}>;

export function auditMarkup(source:string,target:string,path?:string):Issue[];
export function inspectAccessibility(page:any,options?:{tags?:string[];root?:string}):Promise<{issues:Issue[];summary:{tags:string[];root:string;passedRules:number;violatedRules:number;manualReviewRules:number;inapplicableRules:number}}>;
export function inspectMixedDirection(page:any,items:{selector:string;direction:'ltr'|'rtl';isolated?:boolean;language?:string}[]):Promise<{issues:Issue[];checked:number}>;

export function normalizeSearch(input:string):string;
export function roundToman(input:string,mode?:'half-away'|'floor'|'ceil'|'truncate'):string;
export function parseJalaliCivil(input:string):string;
export const extendedContractCases:typeof contractCases;

export interface Suppression {id:string;rule:string;path:string;branch?:string;reason:string;expires:string}
export interface SuppressedIssue {issue:Issue;suppression:Suppression}
export interface ReportScope {source:string;target:string;policyHash:string;engine:string}
export function applySuppressions(issues:Issue[],entries?:Suppression[],asOf?:string):{issues:Issue[];suppressed:SuppressedIssue[];asOf:string};
export function attachScope(report:Report,scope:{source:string;target:string;config?:Options}):Report;
export function policyHash(config:unknown):string;

export type PngComparison = {passed:false;dimensionMismatch:true;expected:[number,number];actual:[number,number];changedPercent:null;diff:null}|{passed:boolean;dimensionMismatch:false;changed:number;pixels:number;changedPercent:number;diff:Uint8Array};
export function comparePng(before:Uint8Array,after:Uint8Array,options?:{channelTolerance?:number;maxChangedPercent?:number}):PngComparison;
export type BrowserEngine='chromium'|'firefox'|'webkit';
export interface SuiteViewport {id:string;width:number;height:number}
export interface Scenario {id:string;steps:ScenarioStep[]}
export interface SuiteRoute {id:string;path:string;ready:string;layout?:BrowserOptions;mixed?:{selector:string;direction:'ltr'|'rtl';isolated?:boolean;language?:string}[];accessibility?:boolean|{tags?:string[];root?:string};scenario?:Scenario;setup?:{path:string;ready:string;scenario:Scenario};visual?:{channelTolerance?:number;maxChangedPercent?:number}}
export interface SuiteConfig {baseUrl:string;routes:SuiteRoute[];viewports?:SuiteViewport[];engines?:BrowserEngine[];environmentLabel?:string}
export interface SuiteEnvironment {platform:string;arch:string;label:string|null;browsers:Partial<Record<BrowserEngine,string>>}
export interface SuiteRun {id:string;engine:BrowserEngine;viewport:string;route:string;completed:boolean;visual:'pending'|'not-requested'|'recorded'|'passed'|'failed'|'missing';changedPercent?:number|null;setup?:{planned:number;executed:number;passed?:boolean};scenario?:{planned:number;executed:number}}
export interface SuiteSummary {planned:number;completed:number;runs:SuiteRun[];recording:boolean;environment:SuiteEnvironment;artifactDirectory?:string}
export function validateSuite(config:unknown):{base:URL;viewports:SuiteViewport[];engines:BrowserEngine[];routes:SuiteRoute[]};
export function runBrowserSuite(playwright:any,config:SuiteConfig,options:{output:string;baseline?:string;record?:boolean;sameOriginOnly?:boolean}):Promise<Report & {suite:SuiteSummary}>;

export function githubAnnotations(report:Report,artifact:string,options?:{limit?:number}):string[];

export function importReport(input:unknown):Report;

export function locateJsonIssues(report:Report,text:string):Report;

export function inspectGettextPlural(text:string,options?:{policy?:'persian'|'singular-only'|'single'}):{issues:Issue[];checked:number;policy:string;applicable:boolean};
export function sortPersian(values:string[]):string[];
export const collationCases:readonly Readonly<{id:string;operation:'sortPersian';input:readonly string[];expected:string}>[];

export function openProject(bundle:unknown):{project:{kind:'farsispec-project';schemaVersion:1;name:string;source:{name:string;text:string};target:{name:string;text:string};config:Options};report:Report};

export function locateCatalogIssues(report:Report,text:string,format?:CatalogFormat):Report;
