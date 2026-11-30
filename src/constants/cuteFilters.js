// Comprehensive Snapchat-style AR Filter Library (25 Working Filters)

export const AR_CATEGORIES = [
  { id: 'all', label: 'All AR' },
  { id: 'cute', label: 'Cute' },
  { id: 'fashion', label: 'Fashion' },
  { id: 'creative', label: 'Creative' }
];

export const CUTE_FILTERS = [
  { id: 'none', name: 'Normal', emoji: '🚫', category: 'all', description: 'No AR overlay' },
  { id: 'dog', name: 'Puppy Dog', emoji: '🐶', category: 'cute', description: 'Floppy puppy ears, snout & tongue' },
  { id: 'cat', name: 'Kawaii Kitty', emoji: '🐱', category: 'cute', description: 'Cat ears, heart nose & whiskers' },
  { id: 'bunny', name: 'Bunny Ears', emoji: '🐰', category: 'cute', description: 'Tall rabbit ears & pink nose' },
  { id: 'bear', name: 'Teddy Bear', emoji: '🐻', category: 'cute', description: 'Round teddy bear ears & muzzle' },
  { id: 'fox', name: 'Cozy Fox', emoji: '🦊', category: 'cute', description: 'Pointed fox ears with white tips' },
  { id: 'panda', name: 'Cute Panda', emoji: '🐼', category: 'cute', description: 'Panda ears, eye patches & nose' },
  { id: 'blush', name: 'Cute Blush', emoji: '😊', category: 'cute', description: 'Soft rosy cheeks & cute freckles' },
  { id: 'hearts', name: 'Falling Hearts', emoji: '💖', category: 'cute', description: 'Rosy blush & floating hearts' },
  { id: 'flowercrown', name: 'Flower Crown', emoji: '🌸', category: 'cute', description: 'Blooming roses & daisies wreath' },
  { id: 'angelhalo', name: 'Angel Halo', emoji: '😇', category: 'cute', description: 'Glowing golden angel halo' },
  { id: 'princess', name: 'Princess Tiara', emoji: '👸', category: 'cute', description: 'Sparkling diamond & pearl tiara' },
  { id: 'devil', name: 'Devil Horns', emoji: '😈', category: 'cute', description: 'Playful crimson devil horns' },
  { id: 'sunglasses', name: 'Black Shades', emoji: '🕶️', category: 'fashion', description: 'Classic dark aviators with shine' },
  { id: 'heartglasses', name: 'Heart Shades', emoji: '😍', category: 'fashion', description: 'Playful pink heart sunglasses' },
  { id: 'roundglasses', name: 'Round Glasses', emoji: '🤓', category: 'fashion', description: 'Minimalist gold round frames' },
  { id: 'retroglasses', name: 'Retro Shades', emoji: '😎', category: 'fashion', description: '80s neon cyber sunglasses' },
  { id: 'crown', name: 'Royal Crown', emoji: '👑', category: 'fashion', description: '24K gold imperial crown' },
  { id: 'beanie', name: 'Cozy Beanie', emoji: '🧶', category: 'fashion', description: 'Warm knitted winter beanie' },
  { id: 'cap', name: 'Street Cap', emoji: '🧢', category: 'fashion', description: 'Urban snapback cap' },
  { id: 'mustache', name: 'Gentleman', emoji: '🥸', category: 'fashion', description: 'Handlebar mustache & monocle' },
  { id: 'butterflies', name: 'Butterflies', emoji: '🦋', category: 'creative', description: 'Pastel butterflies around face' },
  { id: 'stars', name: 'Animated Stars', emoji: '✨', category: 'creative', description: 'Twinkling golden starlight' },
  { id: 'cybervisor', name: 'Neon Outline', emoji: '👽', category: 'creative', description: 'Glowing cyberpunk visor & HUD' },
  { id: 'snow', name: 'Winter Snow', emoji: '❄️', category: 'creative', description: 'Gentle falling snowflakes' },
  { id: 'confetti', name: 'Party Confetti', emoji: '🎉', category: 'creative', description: 'Celebration confetti burst' }
];
