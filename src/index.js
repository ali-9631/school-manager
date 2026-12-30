import { parseCommand } from './command-parser.js';
import { handleCourseCommand } from './courseCommands.js';
import { handleTraineeCommand } from './traineeCommands.js';
import promptSync from 'prompt-sync';

const prompt = promptSync({ sigint: true });

let running = true;

console.log('Welcome to School Manager!');
console.log('Enter QUIT or q or CTRL+C to exit');

while (running) {
  const input = prompt('> ');

  if (input === 'QUIT' || input === 'q') {
    running = false;
    console.log('Goodbye!');
    continue;
  }

  const parsedCommand = parseCommand(input);

  if (!parsedCommand) {
    console.error('ERROR: Invalid command');
    continue;
  }

  const { command, subcommand, args } = parsedCommand;

  const parsedArgs = args.map((arg) => {
    const number = Number(arg);

    return Number.isNaN(number) ? arg : number;
  });

  try {
    switch (command) {
      case 'COURSE':
        handleCourseCommand(subcommand, ...parsedArgs);
        break;

      case 'TRAINEE':
        handleTraineeCommand(subcommand, ...parsedArgs);
        break;

      default:
        console.error(`ERROR: Unknown command: ${command}`);
    }
  } catch (error) {
    console.error(`ERROR: ${error.message}`);
  }
}
