import dayjs, { Dayjs } from 'dayjs';

const THAI_MONTHS = [
  'มกราคม',
  'กุมภาพันธ์',
  'มีนาคม',
  'เมษายน',
  'พฤษภาคม',
  'มิถุนายน',
  'กรกฎาคม',
  'สิงหาคม',
  'กันยายน',
  'ตุลาคม',
  'พฤศจิกายน',
  'ธันวาคม',
];

/** วันที่แบบไทย: 28 พฤศจิกายน 2569 */
export const formatThaiDate = (date: Dayjs = dayjs()): string => {
  return `${date.date()} ${THAI_MONTHS[date.month()]} ${date.year() + 543}`;
};

export const formatDateByLocale = (locale: string, date: Dayjs = dayjs()): string => {
  return locale === 'th' ? formatThaiDate(date) : date.format('D MMMM YYYY');
};

export const formatMonthYearByLocale = (locale: string, date: Dayjs = dayjs()): string => {
  return locale === 'th'
    ? `${THAI_MONTHS[date.month()]} ${date.year() + 543}`
    : date.format('MMMM YYYY');
};
