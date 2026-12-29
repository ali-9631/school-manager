export function parseCommand(userInput) {
  if (typeof userInput !== 'string' || !userInput.trim()) {
    return null;
  }

  const input = userInput.trim().split(/\s+/);

  const command = input[0];
  const subcommand = input[1];
  const args = input.slice(2);

  return {
    command,
    subcommand,
    args,
  };
}
