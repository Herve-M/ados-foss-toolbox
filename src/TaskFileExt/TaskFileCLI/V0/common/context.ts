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
    Input_Taskfile: 'taskfile',
    Input_Command: 'command',
    Input_WorkingDirectoryOption: 'workingDirectory',
    Input_FailFast: 'failfast',
    Input_Force: 'force',
    Input_Parallel: 'parallel',
    Input_Concurrency: 'concurrency',
    Input_ExitCode: 'exitcode',
    // Task output
    Output_ToolPath: 'ToolPath',
    Output_ExitCode: 'ExitCode',
    // Task
    BinaryNameMap: {
        'win32': 'task.exe',
        'darwin': 'task',
        'linux': 'task'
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
    readonly TaskfilePath: string | undefined,
    readonly Command: string,
    readonly WorkingDirectoryPath: string | undefined,
    readonly FailFast: boolean,
    readonly Force: boolean,
    readonly Parallel: boolean,
    readonly Concurrency: number,
    readonly ExitCode: boolean,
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
    const taskfilePathInput = tl.getInput(Constants.Input_Taskfile);
    const command = tl.getInput(Constants.Input_Command, true)!;
    const workingDirectoryPath = tl.getPathInput(Constants.Input_WorkingDirectoryOption, false);
    const failFast = tl.getBoolInput(Constants.Input_FailFast, false);
    const force = tl.getBoolInput(Constants.Input_Force, false);
    const parallel = tl.getBoolInput(Constants.Input_Parallel, false);
    const concurrencyInput = tl.getInput(Constants.Input_Concurrency);
    const concurrency = concurrencyInput ? parseInt(concurrencyInput) : 0;
    const exitCode = tl.getBoolInput(Constants.Input_ExitCode, false);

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
            TaskfilePath: taskfilePathInput,
            Command: command,
            WorkingDirectoryPath: workingDirectoryPath,
            FailFast: failFast,
            Force: force,
            Parallel: parallel,
            Concurrency: concurrency,
            ExitCode: exitCode,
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