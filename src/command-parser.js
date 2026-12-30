export function parseCommand(userInput) {
  if (typeof userInput !== 'string' || !userInput.trim()) {
    return null;
  }

  const input = userInput.trim().split(/\s+/);

  const command = input[0];
  const subcommand = input[1];

  const args = input.slice(2).map((arg) => {
    const number = Number(arg);

    return Number.isNaN(number) ? arg : number;
  });

  return {
    command,
    subcommand,
    args,
  };
}
