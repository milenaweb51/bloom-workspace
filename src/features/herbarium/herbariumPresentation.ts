const dateFormatter = new Intl.DateTimeFormat('ru-RU', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
});

const plurals = new Intl.PluralRules('ru');

export function specimenNumber(number: number) {
  return String(number).padStart(3, '0');
}

export function formatArchiveDate(value: string) {
  return dateFormatter.format(new Date(value));
}

export function taskCount(count: number) {
  const form = plurals.select(count);
  const noun = form === 'one' ? 'задача' : form === 'few' ? 'задачи' : 'задач';
  return `${count} ${noun}`;
}
