import { supabase } from '../db/supabase';

export async function generateDailySetForUser(userId: string) {
  // 1. Fetch User's Subject IDs
  const { data: userSubjectLinks, error: userSubjectError } = await supabase
    .from('user_subjects')
    .select('subject_id')
    .eq('user_id', userId);

  if (userSubjectError || !userSubjectLinks || userSubjectLinks.length === 0) {
    throw new Error(userSubjectError?.message || 'User has no subjects selected.');
  }
  const userSubjectIds = userSubjectLinks.map(link => link.subject_id);

  // 2. Fetch User's Seen Question IDs
  const { data: seenQuestionsData, error: seenError } = await supabase
    .from('user_seen_questions')
    .select('question_id')
    .eq('user_id', userId);

  if (seenError) {
    console.error('Error fetching seen questions:', seenError.message);
  }
  const seenQuestionIds = new Set(seenQuestionsData?.map(q => q.question_id) || []);

  // 3. Fetch Questions from DB
  const { data: allAvailableQuestions, error: questionsError } = await supabase
    .from('questions')
    .select('id, subject_id, question_text, image_url, options, correct_answer')
    .in('subject_id', userSubjectIds);

  if (questionsError || !allAvailableQuestions || allAvailableQuestions.length === 0) {
    throw new Error(questionsError?.message || 'No questions available for your subjects.');
  }

  let unseenQuestions = allAvailableQuestions.filter(q => !seenQuestionIds.has(q.id));
  let seenButAvailableQuestions = allAvailableQuestions.filter(q => seenQuestionIds.has(q.id));

  const selectedQuestions: any[] = [];
  const questionIdsToMarkSeen: { user_id: string; question_id: number }[] = [];

  while (selectedQuestions.length < 10 && unseenQuestions.length > 0) {
    const randomIndex = Math.floor(Math.random() * unseenQuestions.length);
    const question = unseenQuestions[randomIndex];
    selectedQuestions.push(question);
    questionIdsToMarkSeen.push({ user_id: userId, question_id: question.id });
    unseenQuestions.splice(randomIndex, 1);
  }

  while (selectedQuestions.length < 10 && seenButAvailableQuestions.length > 0) {
    const randomIndex = Math.floor(Math.random() * seenButAvailableQuestions.length);
    selectedQuestions.push(seenButAvailableQuestions[randomIndex]);
    seenButAvailableQuestions.splice(randomIndex, 1);
  }

  if (selectedQuestions.length === 0) {
    throw new Error('Could not find any questions for your subjects.');
  }

  // 4. Store Daily Set in DB
  const today = new Date().toISOString().split('T')[0];
  const { data: newDailySet, error: insertError } = await supabase
    .from('daily_sets')
    .insert({
      user_id: userId,
      date: today,
      questions: selectedQuestions,
    })
    .select('id, questions')
    .single();

  if (insertError || !newDailySet) {
    throw new Error(insertError?.message || 'Failed to create daily set.');
  }

  // 5. Record selected questions as seen
  if (questionIdsToMarkSeen.length > 0) {
    const { error: markSeenError } = await supabase
      .from('user_seen_questions')
      .insert(questionIdsToMarkSeen);
    if (markSeenError) {
      console.error('Failed to mark questions as seen:', markSeenError.message);
    }
  }

  return newDailySet;
}
