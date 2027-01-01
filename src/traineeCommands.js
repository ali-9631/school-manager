import {
  saveTraineeData,
  loadTraineeData,
  loadCourseData,
  saveCourseData,
} from './storage.js';
import chalk from 'chalk';
import promptSync from 'prompt-sync';

function addTrainee(firstName, lastName) {
  const trainees = loadTraineeData();

  const match = trainees.some(
    (existingTrainee) =>
      existingTrainee.firstName.trim().toLowerCase() ===
        firstName.trim().toLowerCase() &&
      existingTrainee.lastName.trim().toLowerCase() ===
        lastName.trim().toLowerCase()
  );

  if (match) {
    throw new Error('Trainee already exists');
  }

  let id;

  do {
    id = Math.floor(Math.random() * 99999) + 1;
  } while (trainees.some((trainee) => trainee.id === id));

  const newTrainee = {
    id: id,
    firstName: firstName.trim(),
    lastName: lastName.trim(),
  };

  trainees.push(newTrainee);

  saveTraineeData(trainees);

  console.log(
    `\n${chalk.green('CREATED:')} ${newTrainee.id} ${chalk.cyan(newTrainee.firstName)} ${chalk.cyan(newTrainee.lastName)}\n`
  );
}

function updateTrainee(id, firstName, lastName) {
  const trainees = loadTraineeData();

  const match = trainees.find((trainee) => trainee.id === id);

  if (!match) {
    throw new Error(`Trainee with ID ${id} does not exist`);
  }

  const duplicate = trainees.some(
    (trainee) =>
      trainee.id !== id &&
      trainee.firstName.trim().toLowerCase() ===
        firstName.trim().toLowerCase() &&
      trainee.lastName.trim().toLowerCase() === lastName.trim().toLowerCase()
  );

  if (duplicate) {
    throw new Error('Another trainee already has this name');
  }

  const updatedTrainees = trainees.map((trainee) => {
    if (trainee.id === id) {
      return {
        ...trainee,
        firstName: firstName.trim(),
        lastName: lastName.trim(),
      };
    }
    return trainee;
  });

  saveTraineeData(updatedTrainees);

  console.log(
    `\n${chalk.blue('UPDATED:')} ${id} ${chalk.cyan(firstName.trim())} ${chalk.cyan(lastName.trim())}\n`
  );
}

function deleteTrainee(id) {
  const trainees = loadTraineeData();

  const match = trainees.find((trainee) => trainee.id === id);

  if (!match) {
    throw new Error(`Trainee with ID ${id} does not exist`);
  }

  const prompt = promptSync();

  const answer = prompt(
    chalk.red(
      `Are you sure you want to delete ${match.firstName} ${match.lastName}? `
    )
  );

  if (
    answer.trim().toLowerCase() !== 'y' &&
    answer.trim().toLowerCase() !== 'yes'
  ) {
    console.log(chalk.grey('Deletion cancelled\n'));
    return;
  }

  const updatedTrainees = trainees.filter((trainee) => trainee.id !== id);

  const courses = loadCourseData();

  const updatedCourses = courses.map((course) => ({
    ...course,
    participants: course.participants.filter(
      (participantId) => participantId !== id
    ),
  }));

  saveTraineeData(updatedTrainees);
  saveCourseData(updatedCourses);

  console.log(
    `\n${chalk.red('DELETED:')} ${match.id} ${match.firstName.trim()} ${match.lastName.trim()}\n`
  );
}

function fetchTrainee(id) {
  const trainees = loadTraineeData();
  const courses = loadCourseData();

  const match = trainees.find((trainee) => trainee.id === id);

  if (!match) {
    throw new Error(`Trainee with ID ${id} does not exist`);
  }

  console.log(
    `\n${match.id} ${chalk.bold.cyan(match.firstName)} ${chalk.bold.cyan(match.lastName)}`
  );

  const traineeCourses = courses.filter((course) =>
    course.participants.includes(id)
  );

  const courseNames = traineeCourses.map((course) =>
    chalk.cyan(course.name.trim())
  );

  console.log(
    `Courses: ${courseNames.length ? courseNames.join(', ') : 'None'}\n`
  );

  return match;
}

function fetchAllTrainees() {
  const trainees = loadTraineeData();

  if (trainees.length === 0) {
    console.log(chalk.bold.grey('\nNo trainees found\n'));
    return;
  }

  const sorted = [...trainees].sort(
    (a, b) =>
      a.lastName.localeCompare(b.lastName) ||
      a.firstName.localeCompare(b.firstName)
  );

  console.log(chalk.bold('\n🎓 All Trainees:'));

  sorted.forEach((trainee) => {
    console.log(
      `${trainee.id} ${chalk.cyan(trainee.firstName.trim())} ${chalk.cyan(trainee.lastName.trim())}`
    );
  });

  console.log(`\nTotal: ${trainees.length}\n`);

  return sorted;
}

function searchTrainees(query) {
  const trainees = loadTraineeData();

  const normalizedQuery = query.trim().toLowerCase();

  const results = trainees.filter(
    (trainee) =>
      trainee.firstName.toLowerCase().trim().includes(normalizedQuery) ||
      trainee.lastName.toLowerCase().trim().includes(normalizedQuery)
  );

  console.log('\nResults:');

  results.forEach((trainee) => {
    console.log(
      `${trainee.id} ${chalk.cyan(trainee.firstName.trim())} ${chalk.cyan(trainee.lastName.trim())}`
    );
  });

  console.log(`\nTotal: ${results.length}\n`);

  return results;
}

export function handleTraineeCommand(subcommand, ...args) {
  switch (subcommand) {
    case 'ADD':
      if (args.length !== 2) {
        throw new Error('Must provide first and last name');
      }
      if (typeof args[0] !== 'string' || typeof args[1] !== 'string') {
        throw new Error('First and last name must be strings');
      }
      addTrainee(args[0], args[1]);
      break;

    case 'UPDATE':
      if (args.length !== 3) {
        throw new Error('Must provide ID, first name and last name');
      }
      if (typeof args[0] !== 'number') {
        throw new Error('ID must be a number');
      }
      if (typeof args[1] !== 'string' || typeof args[2] !== 'string') {
        throw new Error('First and last name must be strings');
      }
      updateTrainee(args[0], args[1], args[2]);
      break;

    case 'DELETE':
      if (args.length < 1) {
        throw new Error('Must provide ID');
      }
      if (args.length > 1) {
        throw new Error('Must provide only ID');
      }
      if (typeof args[0] !== 'number') {
        throw new Error('ID must be a number');
      }
      deleteTrainee(args[0]);
      break;

    case 'GET':
      if (args.length < 1) {
        throw new Error('Must provide ID');
      }
      if (args.length > 1) {
        throw new Error('Must provide only ID');
      }
      if (typeof args[0] !== 'number') {
        throw new Error('ID must be a number');
      }
      fetchTrainee(args[0]);
      break;

    case 'GETALL':
      if (args.length !== 0) {
        throw new Error('GETALL takes no arguments');
      }
      fetchAllTrainees();
      break;

    case 'SEARCH':
      if (args.length !== 1) {
        throw new Error('Must provide a query');
      }
      if (typeof args[0] !== 'string') {
        throw new Error('Query must be a string');
      }
      searchTrainees(args[0]);
      break;

    default:
      throw new Error(`Unknown sub command: ${subcommand}`);
  }
}
