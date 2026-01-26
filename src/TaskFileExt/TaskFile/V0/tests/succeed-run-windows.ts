import path = require('path');
import mtr = require('azure-pipelines-task-lib/mock-toolrunner')
import ma = require('azure-pipelines-task-lib/mock-answer');
import tmrm = require('azure-pipelines-task-lib/mock-run');

const taskPath = path.join(__dirname, '..', 'taskfile.js');
const  tmr: tmrm.TaskMockRunner = new tmrm.TaskMockRunner(taskPath);

tmr.setInput('command', 'default');
// tmr.setInput('workspace', undefined);

tmr.registerMock('azure-pipelines-task-lib/toolrunner', mtr);

tmr.registerMock('os', {
  platform: () => 'win32',
  arch: () => 'x64',
});

const a: ma.TaskLibAnswers = <ma.TaskLibAnswers>{
    "which": { 
        "task.exe": "c:\\path\\task.exe"
    },
    "checkPath": { 
        "c:\\path\\task.exe": true
    },
    "exec": {
        "c:\\path\\task.exe --version": {
            "code": 0,
            "stdout": "3.48.0",
            "stderr": ""
        },
        "c:\\path\\task.exe --list-all": { //TODO: change to something more relevant
            "code": 0,
            "stdout": "task: No Taskfile found at \"\"",
            "stderr": ""
        },
        "c:\\path\\task.exe default --verbose --yes": {
            "code": 0,
            "stdout": "Hello, World!",
            "stderr": ""
        },
    }
}
tmr.setAnswers(a);

tmr.run();