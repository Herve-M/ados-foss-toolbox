import path from 'path';
import * as mtr from 'azure-pipelines-task-lib/mock-toolrunner';
import * as ma from 'azure-pipelines-task-lib/mock-answer';
import * as tmrm from 'azure-pipelines-task-lib/mock-run';

const taskPath = path.join(__dirname, '..', 'taskfile.js');
const  tmr: tmrm.TaskMockRunner = new tmrm.TaskMockRunner(taskPath);

tmr.setInput('command', 'default');
// tmr.setInput('workspace', undefined);

tmr.registerMock('azure-pipelines-task-lib/toolrunner', mtr);

tmr.registerMock('os', {
  platform: () => 'linux',
  arch: () => 'x64',
});

const a: ma.TaskLibAnswers = {
    "which": { 
        "task": "/usr/bin/task"
    },
    "checkPath": { 
        "/usr/bin/task": true
    },
    "exec": {
        "/usr/bin/task --version": {
            "code": 0,
            "stdout": "3.48.0",
            "stderr": ""
        },
        "/usr/bin/task --list-all": {
            "code": 0,
            "stdout": "task: No Taskfile found at \"\"",
            "stderr": ""
        },
        "/usr/bin/task default --verbose --yes": {
            "code": 0,
            "stdout": "Hello, World!",
            "stderr": ""
        },
    }
} as ma.TaskLibAnswers;
tmr.setAnswers(a);

tmr.run();