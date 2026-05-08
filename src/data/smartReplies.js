// Smart reply system - responds based on keywords in user's message
export const smartReplies = {
  // Greetings
  hello: [
    "Hey there! 👋 How's it going?",
    "Hi! Great to hear from you!",
    "Hello! What's up?",
    "Hey! How's your day going?"
  ],
  hi: [
    "Hi! 👋",
    "Hey! What's new?",
    "Hello there!"
  ],
  
  // Questions
  how: [
    "I'm doing great, thanks for asking! How about you?",
    "Pretty good! Working on some cool Vue projects. You?",
    "Not bad at all! What about you?"
  ],
  what: [
    "Good question! Let me think...",
    "I'm not entirely sure, but I can find out!",
    "That's interesting - let me get back to you on that"
  ],
  when: [
    "How about tomorrow afternoon?",
    "This week works for me!",
    "Let me check my calendar and get back to you"
  ],
  
  // Tech topics
  vue: [
    "Vue 3 Composition API is amazing! Are you using it?",
    "Just learned about the new Vue 3.4 features - pretty cool!",
    "Vue is my favorite framework! What are you building?"
  ],
  react: [
    "React is cool too! I prefer Vue's simplicity though",
    "Both have their strengths. What do you like about React?",
    "Vue vs React - the eternal debate! 😄"
  ],
  code: [
    "Show me what you're working on!",
    "Love talking about code! What stack are you using?",
    "Coding is life! 💻 What are you building?"
  ],
  bug: [
    "Oh no, bugs! 🐛 Need help debugging?",
    "Bugs are just features in disguise! 😄",
    "Let's squash that bug together!"
  ],
  error: [
    "Errors are the worst! What error are you seeing?",
    "Let's debug this together. What's the error message?",
    "Check the console for more details!"
  ],
  help: [
    "Sure, I'd love to help! What's the issue?",
    "Happy to help! What do you need?",
    "Of course! Let's figure this out together"
  ],
  
  // Social
  thanks: [
    "You're welcome! 😊",
    "No problem at all!",
    "Happy to help!",
    "Anytime! 👍"
  ],
  thank: [
    "You're welcome! 😊",
    "No worries!",
    "Glad I could help!"
  ],
  bye: [
    "Take care! Talk soon 👋",
    "See you later!",
    "Bye! Have a great day!"
  ],
  good: [
    "That's awesome! 🎉",
    "Great to hear!",
    "Nice! Keep it up! 💪"
  ],
  nice: [
    "Thanks! 😊",
    "Appreciate that!",
    "You too!"
  ],
  cool: [
    "Pretty cool, right? 😎",
    "I know, it's awesome!",
    "Glad you like it!"
  ],
  
  // Projects
  project: [
    "How's the project going?",
    "What are you building? Sounds exciting!",
    "Love hearing about new projects! Tell me more"
  ],
  work: [
    "Work is good! Staying busy with Vue stuff",
    "Just shipped a new feature today! 🚀",
    "Work's been interesting lately. How about you?"
  ],
  
  // Time
  today: [
    "Today's been productive!",
    "Not bad so far! How's yours?",
    "Busy day but good!"
  ],
  tomorrow: [
    "Looking forward to it!",
    "Tomorrow should be good!",
    "Can't wait! 🚀"
  ],
  
  // Default/fallback
  default: [
    "Interesting! Tell me more",
    "I see! What else?",
    "That's cool! 😊",
    "Nice! Keep me posted",
    "Got it! 👍",
    "Makes sense!",
    "I hear you!",
    "Sounds good to me!"
  ]
}

// Get a smart reply based on the message text
export function getSmartReply(messageText) {
  const text = messageText.toLowerCase()
  
  // Check for keywords and return appropriate reply
  for (const [keyword, replies] of Object.entries(smartReplies)) {
    if (keyword !== 'default' && text.includes(keyword)) {
      return replies[Math.floor(Math.random() * replies.length)]
    }
  }
  
  // Return default reply if no keyword matched
  const defaults = smartReplies.default
  return defaults[Math.floor(Math.random() * defaults.length)]
}

// Conversation starters when user first messages
export const conversationStarters = [
  "Hey! I see you're online! 👋",
  "What's up? Working on anything exciting?",
  "Hi there! How's the coding going? 💻",
  "Hey! Long time no chat!",
  "Hello! Ready to build something awesome? 🚀"
]

// Follow-up messages after some silence
export const followUpMessages = [
  "Still there? 😊",
  "What do you think?",
  "You busy? No rush!",
  "Let me know when you're back!",
  "Take your time! 👍"
]
