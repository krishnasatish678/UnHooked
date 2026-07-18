const allowedHabits = ['Endless scrolling', 'Late-night phone use', 'Gaming', 'Smoking', 'Alcohol', 'Other'];
const allowedIntensity = ['Low', 'Medium', 'High'];

export function validateCheckIn(input) {
  const value = (field, max = 240) => String(input?.[field] || '').trim().slice(0, max);
  const habit = value('habit', 60); const intensity = value('intensity', 20); const trigger = value('trigger'); const feeling = value('feeling'); const goal = value('goal');
  if (!allowedHabits.includes(habit)) throw new Error('Choose a habit from the list.');
  if (!allowedIntensity.includes(intensity)) throw new Error('Choose an urge intensity.');
  if (!trigger || !feeling || !goal) throw new Error('Please complete trigger, feeling, and goal.');
  return { habit, intensity, trigger, feeling, goal, recentWins: Array.isArray(input.recentWins) ? input.recentWins.slice(0, 4).map(item => String(item).slice(0, 160)) : [] };
}

export function buildCoachRequest(checkIn) {
  const system = `You are UnHooked, a compassionate, practical behaviour-change coach. Help with harmful habits without shame. Do not diagnose, promise treatment, or present as emergency support. For an immediate danger, self-harm, overdose, or withdrawal concern, tell the person to contact local emergency services or a qualified professional. Give a small, achievable intervention for the next 2-15 minutes. Return ONLY valid JSON matching the provided schema.`;
  const prompt = `Create a personalized intervention from this check-in: ${JSON.stringify(checkIn)}. Use their recent wins only as context. Do not claim that you observed data not supplied.`;
  return {
    systemInstruction: { parts: [{ text: system }] }, contents: [{ role: 'user', parts: [{ text: prompt }] }],
    generationConfig: { responseMimeType: 'application/json', responseSchema: { type: 'OBJECT', required: ['opening', 'insight', 'intervention', 'fallback', 'checkInQuestion'], properties: {
      opening: { type: 'STRING' }, insight: { type: 'STRING' }, intervention: { type: 'OBJECT', required: ['title', 'minutes', 'steps'], properties: { title: { type: 'STRING' }, minutes: { type: 'INTEGER' }, steps: { type: 'ARRAY', items: { type: 'STRING' } } } }, fallback: { type: 'STRING' }, checkInQuestion: { type: 'STRING' }
    } } }
  };
}

export function parseCoachResponse(text) {
  let response; try { response = JSON.parse(text); } catch { throw new Error('The coach returned an unreadable response. Please try again.'); }
  if (!response.opening || !response.insight || !response.intervention?.title || !Array.isArray(response.intervention.steps) || !response.fallback || !response.checkInQuestion) throw new Error('The coach response was incomplete. Please try again.');
  return response;
}
