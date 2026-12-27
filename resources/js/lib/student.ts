/** Lesson names shown to students, in both languages. */
const LESSONS: Record<string, [string, string]> = {
    free_consultation: ['Free consultation', 'Bezpłatna konsultacja'],
    trial_lesson: ['Trial lesson', 'Lekcja próbna'],
    '1to1': ['1-to-1 lesson', 'Lekcja indywidualna'],
    group: ['Group class', 'Zajęcia grupowe'],
    conversational: ['Conversation club', 'Klub konwersacji'],
    business: ['Business English', 'Angielski biznesowy'],
};

export const studentLesson = (type: string, locale: string) =>
    LESSONS[type]?.[locale === 'pl' ? 1 : 0] ?? type;
