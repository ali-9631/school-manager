import {
  saveCourseData,
  loadCourseData,
  loadTraineeData,
  validateDate,
} from './storage.js';
import chalk from 'chalk';
import promptSync from 'prompt-sync';

function addCourse(name, startDate) {
  const courses = loadCourseData();

  const match = courses.some(
    (existingCourse) =>
      existingCourse.name.trim().toLowerCase() === name.trim().toLowerCase() &&
      existingCourse.startDate.trim() === startDate.trim()
  );

  if (match) {
    throw new Error('COURSE already exists');
  }

  let id;

  do {
    id = Math.floor(Math.random() * 99999) + 1;
  } while (courses.some((course) => course.id === id));

  const newCourse = {
    id: id,
    name: name.trim(),
    startDate: startDate.trim(),
    participants: [],
  };

  courses.push(newCourse);

  saveCourseData(courses);

  console.log(
    `\n${chalk.green('CREATED:')} ${newCourse.id} ${chalk.cyan(newCourse.name)} ${newCourse.startDate}\n`
  );
}

function updateCourse(id, name, startDate) {
  const courses = loadCourseData();

  const match = courses.find((course) => course.id === id);

  if (!match) {
    throw new Error(`Course with ID ${id} does not exist`);
  }

  const duplicate = courses.some(
    (course) =>
      course.id !== id &&
      course.name.trim() === name.trim() &&
      course.startDate.trim() === startDate.trim()
  );

  if (duplicate) {
    throw new Error('Course already exists');
  }

  const updatedCourses = courses.map((course) => {
    if (course.id === id) {
      return {
        ...course,
        name: name.trim(),
        startDate: startDate.trim(),
      };
    }

    return course;
  });

  saveCourseData(updatedCourses);

  console.log(
    `\n${chalk.blue('UPDATED:')} ${id} ${chalk.cyan(name.trim())} ${startDate.trim()}\n`
  );
}

function deleteCourse(id) {
  const courses = loadCourseData();

  const match = courses.find((course) => course.id === id);

  if (!match) {
    throw new Error(`Course with ID ${id} does not exist`);
  }

  const prompt = promptSync();

  const answer = prompt(
    chalk.red(
      `Are you sure you want to delete ${match.id} ${match.name.trim()}? `
    )
  );

  if (
    answer.trim().toLowerCase() !== 'y' &&
    answer.trim().toLowerCase() !== 'yes'
  ) {
    console.log(chalk.grey('Deletion cancelled\n'));
    return;
  }

  const updatedCourses = courses.filter((course) => course.id !== id);

  saveCourseData(updatedCourses);

  console.log(`\n${chalk.red('DELETED:')} ${match.id} ${match.name.trim()}\n`);
}

function joinCourse(courseID, traineeID) {
  const courses = loadCourseData();
  const trainees = loadTraineeData();

  const courseMatch = courses.find((course) => course.id === courseID);

  if (!courseMatch) {
    throw new Error(`Course with ID ${courseID} does not exist`);
  }

  const traineeMatch = trainees.find((trainee) => trainee.id === traineeID);

  if (!traineeMatch) {
    throw new Error(`Trainee with ID ${traineeID} does not exist`);
  }

  if (courseMatch.participants.includes(traineeID)) {
    throw new Error('The Trainee has already joined this course');
  }

  if (courseMatch.participants.length >= 20) {
    throw new Error('The course is full');
  }

  const enrolledCourses = courses.filter((course) =>
    course.participants.includes(traineeID)
  );

  if (enrolledCourses.length >= 5) {
    throw new Error('A trainee is not allowed to join more than 5 courses');
  }

  courseMatch.participants.push(traineeID);

  saveCourseData(courses);

  console.log(
    `\n${chalk.cyan(traineeMatch.firstName.trim())} ${chalk.cyan(traineeMatch.lastName.trim())} ${chalk.green('Joined')} ${chalk.cyan(courseMatch.name.trim())}\n`
  );
}

function leaveCourse(courseID, traineeID) {
  const courses = loadCourseData();
  const trainees = loadTraineeData();

  const courseMatch = courses.find((course) => course.id === courseID);

  if (!courseMatch) {
    throw new Error(`Course with ID ${courseID} does not exist`);
  }

  const traineeMatch = trainees.find((trainee) => trainee.id === traineeID);

  if (!traineeMatch) {
    throw new Error(`Trainee with ID ${traineeID} does not exist`);
  }

  if (!courseMatch.participants.includes(traineeID)) {
    throw new Error('The Trainee did not join the course');
  }

  courseMatch.participants = courseMatch.participants.filter(
    (id) => id !== traineeID
  );

  saveCourseData(courses);

  console.log(
    `\n${chalk.cyan(traineeMatch.firstName.trim())} ${chalk.cyan(traineeMatch.lastName.trim())} ${chalk.yellow('Left')} ${chalk.cyan(courseMatch.name.trim())}\n`
  );
}

function getCourse(id) {
  const courses = loadCourseData();
  const trainees = loadTraineeData();

  const courseMatch = courses.find((course) => course.id === id);

  if (!courseMatch) {
    throw new Error(`Course with ID ${id} does not exist`);
  }

  console.log(
    `\n${courseMatch.id} ${chalk.bold.cyan(courseMatch.name.trim())} ${courseMatch.startDate.trim()}`
  );
  console.log(`Participants (${courseMatch.participants.length}):`);

  for (const participantID of courseMatch.participants) {
    const trainee = trainees.find((trainee) => trainee.id === participantID);

    if (trainee) {
      console.log(
        `- ${trainee.id} ${chalk.cyan(trainee.firstName.trim())} ${chalk.cyan(trainee.lastName.trim())}`
      );
    }
  }

  console.log('\n');

  return courseMatch;
}

function getAllCourses() {
  const courses = loadCourseData();

  if (courses.length === 0) {
    console.log(chalk.bold.grey('\nNo courses found\n'));
    return;
  }

  const sorted = [...courses].sort((a, b) =>
    a.startDate.localeCompare(b.startDate)
  );

  console.log(chalk.bold('\n💻 Courses:'));

  sorted.forEach((course) => {
    const participantCount = course.participants.length;

    const fullLabel = participantCount >= 20 ? chalk.red('FULL') : '';

    console.log(
      `${course.id} ${chalk.cyan(course.name.trim())} ${course.startDate.trim()} (${participantCount}) ${fullLabel}`
    );
  });

  console.log(`\nTotal: ${courses.length}\n`);

  return sorted;
}

export function handleCourseCommand(subcommand, ...args) {
  switch (subcommand) {
    case 'ADD':
      if (args.length !== 2) {
        throw new Error('Must provide course name and start date');
      }
      if (typeof args[0] !== 'string' || typeof args[1] !== 'string') {
        throw new Error('Course name and start date must be strings');
      }
      if (!validateDate(args[1].trim())) {
        throw new Error('Invalid start date. Must be in yyyy-MM-dd format');
      }
      addCourse(args[0], args[1]);
      break;

    case 'UPDATE':
      if (args.length !== 3) {
        throw new Error('Must provide ID, name and start date');
      }
      if (typeof args[0] !== 'number') {
        throw new Error('ID must be a number');
      }
      if (typeof args[1] !== 'string' || typeof args[2] !== 'string') {
        throw new Error('Course name and start date must be strings');
      }
      if (!validateDate(args[2].trim())) {
        throw new Error('Invalid start date. Must be in yyyy-MM-dd format');
      }
      updateCourse(args[0], args[1], args[2]);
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
      deleteCourse(args[0]);
      break;

    case 'JOIN':
      if (args.length !== 2) {
        throw new Error('Must provide course ID and trainee ID');
      }
      if (typeof args[0] !== 'number' || typeof args[1] !== 'number') {
        throw new Error('Course and trainee ID must be numbers');
      }
      joinCourse(args[0], args[1]);
      break;

    case 'LEAVE':
      if (args.length !== 2) {
        throw new Error('Must provide course ID and trainee ID');
      }
      if (typeof args[0] !== 'number' || typeof args[1] !== 'number') {
        throw new Error('Course and trainee ID must be numbers');
      }
      leaveCourse(args[0], args[1]);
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
      getCourse(args[0]);
      break;

    case 'GETALL':
      if (args.length !== 0) {
        throw new Error('GETALL takes no arguments');
      }
      getAllCourses();
      break;

    default:
      throw new Error(`Unknown sub command: ${subcommand}`);
  }
}
