import chalk from 'chalk';
import promptSync from 'prompt-sync';
import { parseCommand } from './command-parser.js';
import { handleCourseCommand } from './courseCommands.js';
import { handleTraineeCommand } from './traineeCommands.js';

const prompt = promptSync({ sigint: true });

let running = true;

console.clear();
console.log(chalk.cyan.bold('\n🎓 WELCOME TO SCHOOL MANAGER!'));
console.log(chalk.gray('Enter QUIT or q or CTRL+C to exit\n'));

while (running) {
  const userInput = prompt(chalk.cyan('> '));

  if (userInput === 'QUIT' || userInput === 'q') {
    running = false;
    console.log(
      `${chalk.bold.grey('\nThank you for using SCHOOL MANAGER. Goodbye!\n')}`
    );
    continue;
  }

  if (userInput.toLocaleLowerCase().trim() === 'hello') {
    console.log(`${chalk.bold.grey('\nHello! How can I help you?\n')}`);
    continue;
  }

  const parsedCommand = parseCommand(userInput);

  if (
    parsedCommand.command !== 'TRAINEE' &&
    parsedCommand.command !== 'COURSE'
  ) {
    console.error(
      chalk.red('ERROR: Missing command') +
        chalk.grey('\nPlease specify: COURSE or TRAINEE\n')
    );
    continue;
  }

  if (parsedCommand.subcommand === undefined) {
    console.error(
      chalk.red('ERROR: Missing subcommand') +
        chalk.grey(
          '\nPlease specify: ADD, UPDATE, DELETE, SEARCH, JOIN, LEAVE, GET or GETALL\n'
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
    }
  } catch (error) {
    console.error(chalk.red(`ERROR: ${error.message}\n`));
  }
}
