export const randomMessages = [
  "Hey! How's the Vue.js project going? 🚀",
  "Did you check out the new Composition API features?",
  "Want to grab coffee and discuss the architecture? ☕",
  "Just deployed our app to Vercel! 🎉",
  "Have you tried Pinia for state management? It's amazing!",
  "Meeting at 3 PM to review the PRs 📅",
  "Great work on that component refactor! 👏",
  "Can you help me with this Tailwind issue?",
  "The new design looks fantastic! ✨",
  "Let's pair program on this feature tomorrow",
  "Found a cool library for animations 💡",
  "Tests are passing! Green CI pipeline 🟢",
  "Did you see the new Vue 3.4 update?",
  "Code review completed - LGTM! ✅",
  "Anyone up for a hackathon this weekend? 🏆",
  "Just learned about Suspense in Vue 3 - mind blown! 🤯",
  "Can we refactor this to use composables?",
  "TypeScript makes everything so much better 🔷",
  "Deployed the PWA - works offline now! 📱",
  "Check out this article on performance optimization",
  "The dark mode implementation is slick! 🌙",
  "Vite is so much faster than webpack ⚡",
  "Let's organize a Vue meetup in Kigali 🗺️",
  "Documentation updated - please review 📚",
  "Fixed that bug in the router navigation 🐛",
  "Mobile responsive design looking good 📲",
  "Need help with WebSocket integration",
  "VueUse has some amazing utilities! 🧰",
  "Refactored the store to use setup syntax",
  "Demo went well with the client! 🎯"
]

export const typingPhrases = [
  "is typing",
  "is thinking",
  "is writing",
  "recording voice message",
  "is coding..."
]

export const initialChats = [
  {
    userId: 1,
    messages: [
      { id: 1, text: "Hey! Welcome to Kigali ChatHub! 👋", fromMe: false, timestamp: new Date(Date.now() - 86400000).toISOString(), read: true },
      { id: 2, text: "Thanks! Excited to be here", fromMe: true, timestamp: new Date(Date.now() - 86000000).toISOString(), read: true },
      { id: 3, text: "Let me know if you need help with Vue.js", fromMe: false, timestamp: new Date(Date.now() - 3600000).toISOString(), read: false }
    ]
  },
  {
    userId: 2,
    messages: [
      { id: 1, text: "The design system looks great!", fromMe: true, timestamp: new Date(Date.now() - 172800000).toISOString(), read: true },
      { id: 2, text: "Thanks! Used Figma for the mockups", fromMe: false, timestamp: new Date(Date.now() - 86400000).toISOString(), read: true }
    ]
  },
  {
    userId: 3,
    messages: [
      { id: 1, text: "Up for the hackathon next week?", fromMe: false, timestamp: new Date(Date.now() - 7200000).toISOString(), read: true },
      { id: 2, text: "Definitely! Count me in 🚀", fromMe: true, timestamp: new Date(Date.now() - 3600000).toISOString(), read: true }
    ]
  }
]
