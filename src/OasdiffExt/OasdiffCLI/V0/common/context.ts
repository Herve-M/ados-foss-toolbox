import * as tl from 'azure-pipelines-task-lib/task';
import * as os from 'os';
import * as fs from 'fs';

export const Constants = {
    // Env.
    VarDebug: 'System.Debug',
    VarCollectionUri: 'System.CollectionUri',
    VarProjectId: 'System.TeamProjectId',
    VarRepositoryId: 'Build.Repository.ID',
    VarRepositoryPath: 'Build.Repository.LocalPath',
    VarToolDirectory: 'Agent.ToolsDirectory',
    // Task input
    Input_Command: 'command',
    Input_BaseSpecPath: 'baseSpecPath',
    Input_RevisionSpecPath: 'revisionSpecPath',
    Input_OutputFormat: 'outputFormat',
    Input_OutputFile: 'outputFile',
    Input_FailOnDiff: 'failOnDiff',
    Input_ExcludeElements: 'excludeElements',
    // Task output
    Output_ToolPath: 'ToolPath',
    Output_ExitCode: 'ExitCode',
    Output_ReportPath: 'ReportPath',
    // Task
    BinaryNameMap: {
        'win32': 'oasdiff.exe',
        'darwin': 'oasdiff',
        'linux': 'oasdiff'
    } as Record<string, string>,
} as const;


export interface IExtensionContext {
    readonly Environment: IEnvironment,
    readonly Task: ITask,
    readonly Settings: ISettings
}

export interface IEnvironment {
    readonly IsDebug: boolean
    readonly OsPlatform: string,
    readonly OsArchitecture: string,
    readonly CollectionUri: string,
    readonly TeamProjectId: string, 
    readonly RepositoryId: string,
    readonly RepositoryPath: string,
    readonly ToolsDirectory: string,
}

export interface ISettings {
    readonly BinaryName: string,
    readonly Command: string,
    readonly BaseSpecPath: string,
    readonly RevisionSpecPath: string,
    readonly OutputFormat: string,
    readonly OutputFile: string | undefined,
    readonly FailOnDiff: boolean,
    readonly ExcludeElements: string | undefined,
}

export interface ITask {
    readonly Name: string,
    readonly IsPreview: boolean,
    readonly Version: string,
}

export async function getExtensionContext(rootDir: string): Promise<IExtensionContext> {
    // Common
    const isDebug = tl.getVariable(Constants.VarDebug)?.localeCompare('true', undefined, { sensitivity: 'base' }) === 0;

    // Environment
    const baseURI = tl.getVariable(Constants.VarCollectionUri)!;
    const projectId = tl.getVariable(Constants.VarProjectId)!;
    const repositoryId = tl.getVariable(Constants.VarRepositoryId)!;
    const repositoryPath = tl.getVariable(Constants.VarRepositoryPath)!;
    const toolsDirectory = tl.getVariable(Constants.VarToolDirectory)!;

    // Settings
    const binaryName = Constants.BinaryNameMap[os.platform()] ?? undefined;
    if (!binaryName) {
        throw new Error(`Unsupported OS platform: ${os.platform()}`);
    }
    const command = tl.getInput(Constants.Input_Command, true)!;
    const baseSpecPath = tl.getInput(Constants.Input_BaseSpecPath, true)!;
    const revisionSpecPath = tl.getInput(Constants.Input_RevisionSpecPath, true)!;
    const outputFormat = tl.getInput(Constants.Input_OutputFormat) ?? 'yaml';
    const outputFile = tl.getPathInput(Constants.Input_OutputFile, false);
    const failOnDiff = tl.getBoolInput(Constants.Input_FailOnDiff, false);
    const excludeElements = tl.getInput(Constants.Input_ExcludeElements);

    return {
        Environment: {
            IsDebug: isDebug,
            OsPlatform: os.platform(),
            OsArchitecture: os.arch(),
            CollectionUri: baseURI,
            TeamProjectId: projectId,
            RepositoryId: repositoryId,
            RepositoryPath: repositoryPath,
            ToolsDirectory: toolsDirectory,
        } as const,
        Task: getTaskInformation(rootDir),
        Settings: {
            BinaryName: binaryName,
            Command: command,
            BaseSpecPath: baseSpecPath,
            RevisionSpecPath: revisionSpecPath,
            OutputFormat: outputFormat,
            OutputFile: outputFile,
            FailOnDiff: failOnDiff,
            ExcludeElements: excludeElements,
        } as const
    } as const;
}

interface TaskJson {
    name: string;
    preview: boolean;
    version: {
        Major: number;
        Minor: number;
        Patch: number;
    };
}

function getTaskInformation(rootDir: string): ITask {
    const taskJsonPath = tl.resolve(rootDir, 'task.json');    

    let taskJsonContent: string;
    try {
        taskJsonContent = fs.readFileSync(taskJsonPath, 'utf8');
    } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        throw new Error(`Failed to read task definition file at '${taskJsonPath}': ${message}`);
    }

    let taskJson: TaskJson;
    try {
        taskJson = JSON.parse(taskJsonContent) as TaskJson;
    } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        throw new Error(`Failed to parse task definition file at '${taskJsonPath}': ${message}`);
    }

    return {
        Name: taskJson.name,
        IsPreview: taskJson.preview,
        Version: `${taskJson.version.Major}.${taskJson.version.Minor}.${taskJson.version.Patch}`
    } as const;
}
