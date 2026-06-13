const selfAttackWords = ['我真差', '我不行', '我没天赋', '我废了', '我又失败了', '我太笨', '我没救了']
const vagueGoals = ['学习AI', '学习心理学', '提升能力', '变强', '自律', '努力学习']

export function containsSelfAttack(text: string): boolean {
  return selfAttackWords.some((word) => text.includes(word))
}

export function isGoalTooVague(text: string): boolean {
  const normalized = text.trim()
  return vagueGoals.some((goal) => normalized === goal || normalized.includes(goal))
}
