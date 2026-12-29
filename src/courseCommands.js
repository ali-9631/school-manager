import {
  saveCourseData,
  loadCourseData,
  loadTraineeData,
  validateDate,
} from './storage.js';

function addCourse(name, startDate) {
  if (
    typeof name !== 'string' ||
    !name.trim() ||
    typeof startDate !== 'string' ||
    !startDate.trim()
  ) {
    console.error('ERROR: Must provide course name and start date');
    return;
  }

  if (!validateDate(startDate.trim())) {
    console.error('ERROR: Invalid start date. Must be in yyyy-MM-dd format');
    return;
  }

  const courses = loadCourseData();

  const match = courses.some(
    (existingCourse) =>
      existingCourse.name.trim().toLowerCase() === name.trim().toLowerCase() &&
      existingCourse.startDate.trim() === startDate.trim()
  );

  if (match) {
    console.error(`ERROR: COURSE already exists`);
    return;
  }

  let id;

  do {
    id = Math.floor(Math.random() * 100000);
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
    `CREATED: ${newCourse.id} ${newCourse.name} ${newCourse.startDate}`
  );
}

function updateCourse(id, name, startDate) {
  if (
    typeof id !== 'number' ||
    typeof name !== 'string' ||
    !name.trim() ||
    typeof startDate !== 'string' ||
    !startDate.trim()
  ) {
    console.error('ERROR: Must provide ID, name and start date.');
    return;
  }

  if (!validateDate(startDate.trim())) {
    console.error('ERROR: Invalid start date. Must be in yyyy-MM-dd format');
    return;
  }

  const courses = loadCourseData();

  const match = courses.find((course) => course.id === id);

  if (!match) {
    console.error(`ERROR: Course with ID ${id} does not exist`);
    return;
  }

  const duplicate = courses.some(
    (course) =>
      course.id !== id &&
      course.name.trim().toLowerCase() === name.trim().toLowerCase() &&
      course.startDate.trim() === startDate.trim()
  );

  if (duplicate) {
    console.error('ERROR: Course already exists');
    return;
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

  console.log(`UPDATED: ${id} ${name.trim()} ${startDate.trim()}`);
}

function deleteCourse(id) {
  if (typeof id !== 'number') {
    console.error(`ERROR: Must provide a valid ID`);
    return;
  }

  const courses = loadCourseData();

  const match = courses.find((course) => course.id === id);

  if (!match) {
    console.error(`ERROR: Course with ID ${id} does not exist`);
    return;
  }

  const updatedCourses = courses.filter((course) => course.id !== id);

  saveCourseData(updatedCourses);

  console.log(`DELETED: ${match.id} ${match.name.trim()}`);
}

function joinCourse(courseID, traineeID) {
  if (typeof courseID !== 'number' || typeof traineeID !== 'number') {
    console.error('ERROR: Must provide course ID and trainee ID');
    return;
  }

  const courses = loadCourseData();
  const trainees = loadTraineeData();

  const courseMatch = courses.find((course) => course.id === courseID);

  if (!courseMatch) {
    console.error(`ERROR: Course with ID ${courseID} does not exist`);
    return;
  }

  const traineeMatch = trainees.find((trainee) => trainee.id === traineeID);

  if (!traineeMatch) {
    console.error(`ERROR: Trainee with ID ${traineeID} does not exist`);
    return;
  }

  if (courseMatch.participants.includes(traineeID)) {
    console.error('ERROR: The Trainee has already joined this course');
    return;
  }

  if (courseMatch.participants.length >= 20) {
    console.error('ERROR: The course is full');
    return;
  }

  const enrolledCourses = courses.filter((course) =>
    course.participants.includes(traineeID)
  );

  if (enrolledCourses.length >= 5) {
    console.error(
      'ERROR: A trainee is not allowed to join more than 5 courses'
    );
    return;
  }

  courseMatch.participants.push(traineeID);

  saveCourseData(courses);

  console.log(
    `${traineeMatch.firstName.trim()} ${traineeMatch.lastName.trim()} Joined ${courseMatch.name.trim()}`
  );
}

function leaveCourse(courseID, traineeID) {
  if (typeof courseID !== 'number' || typeof traineeID !== 'number') {
    console.error('ERROR: Must provide course ID and trainee ID');
    return;
  }

  const courses = loadCourseData();
  const trainees = loadTraineeData();

  const courseMatch = courses.find((course) => course.id === courseID);

  if (!courseMatch) {
    console.error(`ERROR: Course with ID ${courseID} does not exist`);
    return;
  }

  const traineeMatch = trainees.find((trainee) => trainee.id === traineeID);

  if (!traineeMatch) {
    console.error(`ERROR: Trainee with ID ${traineeID} does not exist`);
    return;
  }

  if (!courseMatch.participants.includes(traineeID)) {
    console.error('ERROR: The Trainee did not join the course');
    return;
  }

  courseMatch.participants = courseMatch.participants.filter(
    (id) => id !== traineeID
  );

  saveCourseData(courses);

  console.log(
    `${traineeMatch.firstName.trim()} ${traineeMatch.lastName.trim()} Left ${courseMatch.name.trim()}`
  );
}

function getCourse(id) {
  if (typeof id !== 'number') {
    console.error('ERROR: Must provide a valid ID');
    return;
  }

  const courses = loadCourseData();
  const trainees = loadTraineeData();

  const courseMatch = courses.find((course) => course.id === id);

  if (!courseMatch) {
    console.error(`ERROR: Course with ID ${id} does not exist`);
    return;
  }

  console.log(
    `${courseMatch.id} ${courseMatch.name.trim()} ${courseMatch.startDate.trim()}`
  );
  console.log(`Participants (${courseMatch.participants.length}):`);

  for (const participantID of courseMatch.participants) {
    const trainee = trainees.find((trainee) => trainee.id === participantID);

    if (trainee) {
      console.log(
        `- ${trainee.id} ${trainee.firstName.trim()} ${trainee.lastName.trim()}`
      );
    }
  }

  return courseMatch;
}

function getAllCourses() {
  const courses = loadCourseData();

  if (courses.length === 0) {
    console.log('No courses found');
    return;
  }

  const sorted = [...courses].sort((a, b) =>
    a.startDate.localeCompare(b.startDate)
  );

  console.log('Courses:');

  sorted.forEach((course) => {
    const participantCount = course.participants.length;

    const fullLabel = participantCount >= 20 ? 'FULL' : '';

    console.log(
      `${course.id} ${course.name.trim()} ${course.startDate.trim()} ${participantCount} ${fullLabel}`
    );
  });

  console.log(`\nTotal: ${courses.length}`);

  return sorted;
}

export function handleCourseCommand(subcommand, ...args) {
  switch (subcommand) {
    case 'ADD':
      addCourse(args[0], args[1]);
      break;

    case 'UPDATE':
      updateCourse(args[0], args[1], args[2]);
      break;

    case 'DELETE':
      deleteCourse(args[0]);
      break;

    case 'JOIN':
      joinCourse(args[0], args[1]);
      break;

    case 'LEAVE':
      leaveCourse(args[0], args[1]);
      break;

    case 'GET':
      getCourse(args[0]);
      break;

    case 'GETALL':
      getAllCourses();
      break;

    default:
      console.error(`ERROR: Unknown course command: ${subcommand}`);
  }
}
