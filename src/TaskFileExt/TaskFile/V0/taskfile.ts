import * as tl from 'azure-pipelines-task-lib/task';

async function run() {
    try {
        //
        await Promise.all([]);
        const runReturnCode = 0;

        tl.setResult(runReturnCode == 0 ? tl.TaskResult.Succeeded : tl.TaskResult.Failed, `Return code was: ${runReturnCode}`, true);
        
    } catch (error: unknown) {
        if(error instanceof Error) {
            tl.error(error.message);
            tl.setResult(tl.TaskResult.Failed, error.message, true);
        } else {
            tl.setResult(tl.TaskResult.Failed, 'An unknown error occurred', true);
            return;
        }       
    }
}

void run();