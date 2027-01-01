import chalk from 'chalk';
import promptSync from 'prompt-sync';
import { parseCommand } from './command-parser.js';
import { handleCourseCommand } from './courseCommands.js';
import { handleTraineeCommand } from './traineeCommands.js';

const prompt = promptSync({ sigint: true });

let running = true;

console.clear();
console.log(chalk.cyan.bold('\n🎓 Welcome to School Manager!'));
console.log(chalk.gray('Enter QUIT or q or CTRL+C to exit\n'));

while (running) {
  const input = prompt(chalk.cyan('> '));

  if (input === 'QUIT' || input === 'q') {
    running = false;
    console.log(
      `${chalk.bold.grey('\nThank you for reviewing my code. Goodbye!\n')}`
    );
    continue;
  }

  if (
    input.toLocaleLowerCase() === 'hello' ||
    input.toLocaleLowerCase() === 'hello!'
  ) {
    console.log(`${chalk.bold.grey('\nHello! How can I help you?\n')}`);
    continue;
  }

  const parsedCommand = parseCommand(input);

  if (
    !parsedCommand ||
    typeof parsedCommand.command !== 'string' ||
    typeof parsedCommand.subcommand !== 'string' ||
    !Array.isArray(parsedCommand.args)
  ) {
    console.error(
      chalk.red(
        'ERROR: Invalid command. Expected: COURSE/TRAINEE <SUBCOMMAND> [arguments]\n'
      )
    );
    continue;
  }

  const { command, subcommand, args } = parsedCommand;

  try {
    switch (command) {
      case 'COURSE':
        handleCourseCommand(subcommand, ...args);
        break;

      case 'TRAINEE':
        handleTraineeCommand(subcommand, ...args);
        break;

      default:
        console.error(chalk.red(`ERROR: Unknown command: ${command}\n`));
    }
  } catch (error) {
    console.error(chalk.red(`ERROR: ${error.message}\n`));
  }
}
