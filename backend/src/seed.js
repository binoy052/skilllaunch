/**
 * SkillLaunch Seed Script
 * Run: node src/seed.js
 *
 * Populates the database with realistic Indian-market data including:
 *  - Admin + mentor + regular users
 *  - 15+ skills across all categories
 *  - 12+ approved business ideas with INR pricing
 *  - 1 Mentor document linked to priya
 *  - Detailed roadmaps for 4 business ideas (4 phases × 3-4 steps)
 *  - 10+ approved resources
 */

require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// Models
const User = require('./models/User');
const BusinessIdea = require('./models/BusinessIdea');
const Skill = require('./models/Skill');
const Roadmap = require('./models/Roadmap');
const Resource = require('./models/Resource');
const Mentor = require('./models/Mentor');
const Session = require('./models/Session');
const Progress = require('./models/Progress');
const Feedback = require('./models/Feedback');

// ─── Connect ──────────────────────────────────────────────────────────────────

const connectAndSeed = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');
    await runSeed();
  } catch (err) {
    console.error('❌ Seed failed:', err.message);
    process.exit(1);
  }
};

// ─── Clear all collections ────────────────────────────────────────────────────

const clearCollections = async () => {
  const collections = [User, BusinessIdea, Skill, Roadmap, Resource, Mentor, Session, Progress, Feedback];
  for (const model of collections) {
    await model.deleteMany({});
  }
  console.log('🗑️  All collections cleared');
};

// ─── Seed users ───────────────────────────────────────────────────────────────

const seedUsers = async () => {
  const salt = await bcrypt.genSalt(10);

  const usersData = [
    {
      name: 'Admin User',
      email: 'admin@skilllaunch.com',
      password: await bcrypt.hash('admin123', salt),
      role: 'admin',
      bio: 'Platform administrator for SkillLaunch.',
      location: 'Mumbai, Maharashtra',
      isActive: true,
    },
    {
      name: 'Priya Sharma',
      email: 'priya@skilllaunch.com',
      password: await bcrypt.hash('mentor123', salt),
      role: 'mentor',
      bio: 'Passionate fashion entrepreneur and mentor with 8 years of tailoring & handicraft experience.',
      location: 'Jaipur, Rajasthan',
      skills: ['tailoring', 'fashion design', 'handicrafts', 'embroidery'],
      interests: ['fashion', 'creative', 'business'],
      isActive: true,
    },
    {
      name: 'Ravi Kumar',
      email: 'ravi@example.com',
      password: await bcrypt.hash('user1234', salt),
      role: 'user',
      bio: 'Aspiring entrepreneur from a small town in UP. Learning digital skills.',
      location: 'Lucknow, Uttar Pradesh',
      skills: ['computer basics', 'typing', 'ms office'],
      interests: ['digital', 'education', 'business'],
      isActive: true,
    },
    {
      name: 'Meena Devi',
      email: 'meena@example.com',
      password: await bcrypt.hash('user1234', salt),
      role: 'user',
      bio: 'Homemaker with passion for cooking and home-based business.',
      location: 'Pune, Maharashtra',
      skills: ['cooking', 'baking', 'food preservation'],
      interests: ['culinary', 'agricultural', 'business'],
      isActive: true,
    },
  ];

  const users = await User.insertMany(usersData);
  console.log(`👤 Created ${users.length} users`);
  return users;
};

// ─── Seed skills ──────────────────────────────────────────────────────────────

const seedSkills = async () => {
  const skillsData = [
    // Technical
    { name: 'Computer Basics', category: 'technical', icon: '💻', description: 'Fundamental computer skills including MS Office and internet usage' },
    { name: 'Mobile Repair', category: 'technical', icon: '📱', description: 'Diagnosis and repair of smartphones and tablets' },
    { name: 'Electrical Work', category: 'technical', icon: '⚡', description: 'Basic home and commercial electrical wiring and repair' },
    // Creative
    { name: 'Embroidery', category: 'creative', icon: '🧵', description: 'Hand and machine embroidery including zardozi and phulkari' },
    { name: 'Pottery & Ceramics', category: 'creative', icon: '🏺', description: 'Traditional clay pottery and modern ceramic art' },
    { name: 'Painting & Art', category: 'creative', icon: '🎨', description: 'Canvas painting, rangoli, madhubani and warli art' },
    // Culinary
    { name: 'Cooking & Baking', category: 'culinary', icon: '👩‍🍳', description: 'Traditional Indian cooking, snacks, sweets and baked goods' },
    { name: 'Pickles & Preserves', category: 'culinary', icon: '🥫', description: 'Indian achaar, murabba, and food preservation techniques' },
    { name: 'Dairy Processing', category: 'culinary', icon: '🥛', description: 'Paneer, ghee, curd, and other dairy product making' },
    // Fashion
    { name: 'Tailoring', category: 'fashion', icon: '✂️', description: 'Stitching garments including sarees, salwar-suits and western wear' },
    { name: 'Fashion Design', category: 'fashion', icon: '👗', description: 'Designing ethnic and fusion clothing for women and children' },
    { name: 'Bag Making', category: 'fashion', icon: '👜', description: 'Handmade jute, cloth and leather bags' },
    // Repair
    { name: 'Electronics Repair', category: 'repair', icon: '🔌', description: 'Repair of home appliances, fans, irons and small devices' },
    { name: 'Bicycle Repair', category: 'repair', icon: '🚲', description: 'Servicing, repair and customisation of cycles' },
    // Education
    { name: 'Tutoring', category: 'education', icon: '📚', description: 'Teaching school subjects, competitive exams and spoken English' },
    { name: 'Spoken English', category: 'education', icon: '🗣️', description: 'Communication skills and English language training' },
    // Agricultural
    { name: 'Organic Farming', category: 'agricultural', icon: '🌱', description: 'Natural and chemical-free farming techniques' },
    { name: 'Mushroom Cultivation', category: 'agricultural', icon: '🍄', description: 'Growing oyster and button mushrooms at home or small farms' },
    // Beauty
    { name: 'Mehendi/Henna', category: 'beauty', icon: '🌿', description: 'Bridal and decorative henna application' },
    { name: 'Beauty & Parlour', category: 'beauty', icon: '💄', description: 'Haircare, skincare, threading and basic salon services' },
    // Digital
    { name: 'Social Media Marketing', category: 'digital', icon: '📲', description: 'Managing Instagram, Facebook and WhatsApp Business for brands' },
    { name: 'Graphic Design', category: 'digital', icon: '🖼️', description: 'Creating posters, logos and digital content using Canva and Photoshop' },
    // Business
    { name: 'GST & Accounting', category: 'business', icon: '📊', description: 'Basic bookkeeping, GST filing and tally software' },
    { name: 'Sales & Negotiation', category: 'business', icon: '🤝', description: 'Customer acquisition, selling techniques and negotiation skills' },
  ];

  const skills = await Skill.insertMany(skillsData);
  console.log(`🎯 Created ${skills.length} skills`);
  return skills;
};

// ─── Seed business ideas ──────────────────────────────────────────────────────

const seedIdeas = async (adminId) => {
  const ideasData = [
    {
      title: 'Home Tailoring & Stitching Business',
      description: 'Start a tailoring business from home. Stitch sarees, salwar-kameez, blouses and school uniforms. Serve your neighbourhood and local market.',
      category: 'tailoring',
      difficulty: 'beginner',
      startupCost: 'low',
      startupCostRange: '₹15,000 - ₹40,000',
      earningPotential: 'medium',
      earningRange: '₹8,000 - ₹25,000/month',
      timeToLaunch: '1-2 months',
      skills: ['tailoring', 'fashion design'],
      tags: ['tailoring', 'stitching', 'fashion', 'home-based', 'women'],
      thumbnail: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600',
      isApproved: true,
      viewCount: 543,
      createdBy: adminId,
    },
    {
      title: 'Tiffin & Home-Cooked Meal Delivery',
      description: 'Prepare and deliver hygienic, home-cooked Indian meals to office workers, students and bachelors. Start with 10-20 tiffins per day from your kitchen.',
      category: 'food',
      difficulty: 'beginner',
      startupCost: 'low',
      startupCostRange: '₹5,000 - ₹20,000',
      earningPotential: 'medium',
      earningRange: '₹12,000 - ₹35,000/month',
      timeToLaunch: '2-4 weeks',
      skills: ['cooking & baking'],
      tags: ['tiffin', 'food delivery', 'home-based', 'women', 'daily income'],
      thumbnail: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600',
      isApproved: true,
      viewCount: 812,
      createdBy: adminId,
    },
    {
      title: 'Smartphone & Mobile Repair Shop',
      description: 'Open a mobile repair shop in a busy market area. Fix cracked screens, batteries and software issues. High demand in every Indian city and town.',
      category: 'repair',
      difficulty: 'intermediate',
      startupCost: 'medium',
      startupCostRange: '₹30,000 - ₹80,000',
      earningPotential: 'high',
      earningRange: '₹18,000 - ₹50,000/month',
      timeToLaunch: '1-2 months',
      skills: ['mobile repair', 'electronics repair'],
      tags: ['mobile repair', 'tech', 'shop', 'service', 'smartphone'],
      thumbnail: 'https://images.unsplash.com/photo-1556742393-d75f468bfcb0?w=600',
      isApproved: true,
      viewCount: 689,
      createdBy: adminId,
    },
    {
      title: 'Organic Vegetable Farming',
      description: 'Grow pesticide-free vegetables and sell directly to consumers, local markets and restaurants. Premium pricing for organic produce. Suitable for 1-5 acres of land.',
      category: 'agriculture',
      difficulty: 'intermediate',
      startupCost: 'medium',
      startupCostRange: '₹25,000 - ₹75,000',
      earningPotential: 'medium',
      earningRange: '₹15,000 - ₹45,000/month',
      timeToLaunch: '3-6 months',
      skills: ['organic farming'],
      tags: ['farming', 'organic', 'vegetables', 'agriculture', 'rural'],
      thumbnail: 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=600',
      isApproved: true,
      viewCount: 421,
      createdBy: adminId,
    },
    {
      title: 'Home Beauty Parlour',
      description: 'Run a beauty parlour from home offering threading, waxing, facials, mehendi and bridal makeup. Low setup cost, high repeat customers.',
      category: 'beauty',
      difficulty: 'beginner',
      startupCost: 'low',
      startupCostRange: '₹10,000 - ₹30,000',
      earningPotential: 'medium',
      earningRange: '₹10,000 - ₹30,000/month',
      timeToLaunch: '1-2 months',
      skills: ['beauty & parlour', 'mehendi/henna'],
      tags: ['beauty', 'parlour', 'home-based', 'women', 'bridal'],
      thumbnail: 'https://images.unsplash.com/photo-1560066984-138daaa4e74f?w=600',
      isApproved: true,
      viewCount: 376,
      createdBy: adminId,
    },
    {
      title: 'Private Home Tuition Classes',
      description: 'Teach school students from your home or visit their homes. Classes 1-10 for Maths, Science and English. Also prepare students for competitive exams.',
      category: 'education',
      difficulty: 'beginner',
      startupCost: 'low',
      startupCostRange: '₹2,000 - ₹10,000',
      earningPotential: 'medium',
      earningRange: '₹8,000 - ₹30,000/month',
      timeToLaunch: '1-2 weeks',
      skills: ['tutoring', 'spoken english'],
      tags: ['tuition', 'education', 'teaching', 'home-based', 'children'],
      thumbnail: 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=600',
      isApproved: true,
      viewCount: 534,
      createdBy: adminId,
    },
    {
      title: 'Handmade Pickle & Papad Business',
      description: 'Make and sell traditional Indian pickles (mango, chilli, lemon), papads, and vadis. Package attractively and sell online, in local stores and to gifting customers.',
      category: 'food',
      difficulty: 'beginner',
      startupCost: 'low',
      startupCostRange: '₹5,000 - ₹15,000',
      earningPotential: 'low',
      earningRange: '₹6,000 - ₹20,000/month',
      timeToLaunch: '1-2 months',
      skills: ['pickles & preserves', 'cooking & baking'],
      tags: ['pickle', 'papad', 'food', 'home-based', 'women'],
      thumbnail: 'https://images.unsplash.com/photo-1598300042247-d088f8ab3a91?w=600',
      isApproved: true,
      viewCount: 298,
      createdBy: adminId,
    },
    {
      title: 'Freelance Social Media Management',
      description: 'Help local businesses manage their Instagram and Facebook pages. Create posts, run ads and grow their online presence. Work from home with just a smartphone and laptop.',
      category: 'digital',
      difficulty: 'beginner',
      startupCost: 'low',
      startupCostRange: '₹0 - ₹5,000',
      earningPotential: 'high',
      earningRange: '₹10,000 - ₹40,000/month',
      timeToLaunch: '2-4 weeks',
      skills: ['social media marketing', 'graphic design'],
      tags: ['digital marketing', 'social media', 'freelance', 'online', 'youth'],
      thumbnail: 'https://images.unsplash.com/photo-1611926653458-09294b3142bf?w=600',
      isApproved: true,
      viewCount: 921,
      createdBy: adminId,
    },
    {
      title: 'Mushroom Cultivation at Home',
      description: 'Grow oyster mushrooms in a spare room, terrace or shed. Low investment, ready harvest in 25-30 days. Sell to vegetable vendors, hotels and supermarkets.',
      category: 'agriculture',
      difficulty: 'beginner',
      startupCost: 'low',
      startupCostRange: '₹5,000 - ₹20,000',
      earningPotential: 'medium',
      earningRange: '₹8,000 - ₹25,000/month',
      timeToLaunch: '3-4 weeks',
      skills: ['mushroom cultivation'],
      tags: ['mushroom', 'farming', 'home-based', 'agriculture', 'low investment'],
      thumbnail: 'https://images.unsplash.com/photo-1537689098886-a8df26d1b0c0?w=600',
      isApproved: true,
      viewCount: 267,
      createdBy: adminId,
    },
    {
      title: 'Jute & Cloth Bag Making',
      description: 'Handcraft eco-friendly jute and cloth bags. Sell to shops, corporates for gifting, schools and directly online. High demand post plastic-bag ban.',
      category: 'crafts',
      difficulty: 'beginner',
      startupCost: 'low',
      startupCostRange: '₹8,000 - ₹20,000',
      earningPotential: 'low',
      earningRange: '₹7,000 - ₹22,000/month',
      timeToLaunch: '1-2 months',
      skills: ['bag making', 'embroidery'],
      tags: ['jute bags', 'eco-friendly', 'handmade', 'craft', 'women'],
      thumbnail: 'https://images.unsplash.com/photo-1534859108275-a3a6f52a7550?w=600',
      isApproved: true,
      viewCount: 345,
      createdBy: adminId,
    },
    {
      title: 'Computer Training Centre',
      description: 'Run basic computer and tally classes in a small rented room. Target school students, job-seekers and homemakers. High demand in tier-2 and tier-3 towns.',
      category: 'education',
      difficulty: 'intermediate',
      startupCost: 'medium',
      startupCostRange: '₹40,000 - ₹1,20,000',
      earningPotential: 'high',
      earningRange: '₹20,000 - ₹60,000/month',
      timeToLaunch: '2-3 months',
      skills: ['computer basics', 'gst & accounting'],
      tags: ['computer class', 'training', 'education', 'tally', 'tier-2'],
      thumbnail: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=600',
      isApproved: true,
      viewCount: 478,
      createdBy: adminId,
    },
    {
      title: 'Mehendi & Bridal Art Services',
      description: 'Offer mehendi application at weddings, festivals and events. Also do mehendi training classes for aspiring artists. Work can be home-based or at venues.',
      category: 'beauty',
      difficulty: 'beginner',
      startupCost: 'low',
      startupCostRange: '₹3,000 - ₹10,000',
      earningPotential: 'medium',
      earningRange: '₹8,000 - ₹30,000/month',
      timeToLaunch: '2-4 weeks',
      skills: ['mehendi/henna'],
      tags: ['mehendi', 'bridal', 'art', 'festival', 'women'],
      thumbnail: 'https://images.unsplash.com/photo-1583009763999-a8b5f3f2d0b2?w=600',
      isApproved: true,
      viewCount: 389,
      createdBy: adminId,
    },
  ];

  const ideas = await BusinessIdea.insertMany(ideasData);
  console.log(`💡 Created ${ideas.length} business ideas`);
  return ideas;
};

// ─── Seed mentor ──────────────────────────────────────────────────────────────

const seedMentor = async (priyaUser, adminId) => {
  const mentor = await Mentor.create({
    userId: priyaUser._id,
    expertise: ['tailoring', 'fashion design', 'handicrafts', 'embroidery', 'bag making'],
    experience: 8,
    bio: 'I started my tailoring business 8 years ago with a single sewing machine and ₹15,000. Today I run a boutique employing 6 women in Jaipur. I mentor aspiring entrepreneurs across India in fashion, handicrafts and small business setup.',
    sessionRate: 0,
    currency: 'INR',
    availability: 'available',
    languages: ['Hindi', 'English', 'Rajasthani'],
    rating: 4.8,
    totalRatings: 24,
    totalSessions: 37,
    isVerified: true,
    verifiedBy: adminId,
    linkedIn: 'https://linkedin.com/in/priya-sharma-jaipur',
  });

  console.log('🧑‍🏫 Created 1 verified mentor (Priya Sharma)');
  return mentor;
};

// ─── Seed roadmaps ────────────────────────────────────────────────────────────

const seedRoadmaps = async (ideas, adminId) => {
  const tailoringIdea = ideas.find((i) => i.title.includes('Tailoring'));
  const tiffinIdea = ideas.find((i) => i.title.includes('Tiffin'));
  const mobileIdea = ideas.find((i) => i.title.includes('Smartphone'));
  const socialMediaIdea = ideas.find((i) => i.title.includes('Social Media'));

  const roadmapsData = [
    // ── Tailoring Roadmap ──────────────────────────────────────────────────────
    {
      businessIdeaId: tailoringIdea._id,
      title: 'Home Tailoring Business Roadmap',
      description: 'A complete 12-week guide to launching and growing your home-based tailoring business in India.',
      createdBy: adminId,
      phases: [
        {
          phaseNumber: 1,
          title: 'Phase 1: Skill Building & Setup',
          description: 'Learn the core tailoring skills and set up your workspace.',
          duration: 'Week 1-3',
          steps: [
            {
              title: 'Complete a tailoring course',
              description: 'Join a 3-month certificate course at your nearest polytechnic, women\'s ITI or online platform like NIIT.',
              type: 'learn',
              isRequired: true,
              resources: ['https://www.nsdcindia.org/skill-india-courses', 'YouTube: Sewing for Beginners by SewingTimes'],
              estimatedCost: '₹500 - ₹3,000',
              checklist: ['Enrol in course', 'Complete basic stitching module', 'Practice blouse & salwar cutting', 'Get course certificate'],
            },
            {
              title: 'Purchase sewing machine & tools',
              description: 'Buy a reliable domestic or semi-industrial sewing machine. Usha or Singer are trusted Indian brands.',
              type: 'action',
              isRequired: true,
              resources: ['https://www.amazon.in/s?k=usha+sewing+machine'],
              estimatedCost: '₹7,000 - ₹15,000',
              checklist: ['Research machine models', 'Visit local sewing machine dealer', 'Buy machine, scissors, measuring tape, thread and chalk', 'Set up machine in well-lit area'],
            },
            {
              title: 'Set up home workspace',
              description: 'Dedicate a corner of your home as the tailoring area with good lighting and a cutting table.',
              type: 'action',
              isRequired: false,
              resources: [],
              estimatedCost: '₹2,000 - ₹5,000',
              checklist: ['Clear dedicated space', 'Install proper lighting', 'Arrange storage for cloth and accessories', 'Create sample measurement chart'],
            },
          ],
        },
        {
          phaseNumber: 2,
          title: 'Phase 2: Legal & Financial Setup',
          description: 'Register your business and set up basic accounts.',
          duration: 'Week 4-5',
          steps: [
            {
              title: 'Register under Udyam (MSME)',
              description: 'Get free Udyam registration online. This gives you access to government schemes and bank loans.',
              type: 'legal',
              isRequired: true,
              resources: ['https://udyamregistration.gov.in'],
              estimatedCost: 'Free',
              checklist: ['Prepare Aadhaar and PAN', 'Register on Udyam portal', 'Download Udyam certificate', 'Open a business bank account'],
            },
            {
              title: 'Open a business bank account',
              description: 'Open a zero-balance Jan Dhan or basic savings account to keep business and personal finances separate.',
              type: 'financial',
              isRequired: true,
              resources: ['https://www.pmjdy.gov.in'],
              estimatedCost: 'Free',
              checklist: ['Visit nearest bank with Aadhaar + PAN', 'Open account in your name', 'Set up UPI / Google Pay for payments', 'Note down account number for billing'],
            },
            {
              title: 'Set pricing for services',
              description: 'Research local market rates and set competitive yet profitable prices for blouses, salwars, saree falls, etc.',
              type: 'financial',
              isRequired: true,
              resources: [],
              estimatedCost: 'No cost',
              checklist: ['Survey 3-5 tailors in your area for rates', 'List all services with prices', 'Create a printed price list', 'Offer 10% launch discount for first month'],
            },
          ],
        },
        {
          phaseNumber: 3,
          title: 'Phase 3: First Customers & Marketing',
          description: 'Get your first paying customers and spread the word.',
          duration: 'Week 6-9',
          steps: [
            {
              title: 'Create a WhatsApp Business profile',
              description: 'Set up WhatsApp Business with your name, location, working hours and service menu.',
              type: 'marketing',
              isRequired: true,
              resources: ['https://business.whatsapp.com'],
              estimatedCost: 'Free',
              checklist: ['Download WhatsApp Business app', 'Add profile photo and services', 'Create catalogue with photos of your work', 'Join 2-3 local community groups'],
            },
            {
              title: 'Get first 10 customers from neighbours',
              description: 'Do free or discounted stitching for 3-5 friends and family. Use their feedback and referrals to grow.',
              type: 'marketing',
              isRequired: true,
              resources: [],
              estimatedCost: 'Time cost only',
              checklist: ['Inform 20+ neighbours personally', 'Do 3 free samples for close contacts', 'Ask each happy customer for 2 referrals', 'Collect testimonials as WhatsApp messages'],
            },
            {
              title: 'Distribute pamphlets in the area',
              description: 'Print 500-1000 pamphlets and distribute in nearby apartments, schools and markets.',
              type: 'marketing',
              isRequired: false,
              resources: [],
              estimatedCost: '₹500 - ₹1,500',
              checklist: ['Design pamphlet on Canva', 'Print 500 copies', 'Distribute in 2km radius', 'Leave at local kirana stores'],
            },
          ],
        },
        {
          phaseNumber: 4,
          title: 'Phase 4: Growth & Scaling',
          description: 'Expand your services and income streams.',
          duration: 'Week 10-12',
          steps: [
            {
              title: 'Add speciality services',
              description: 'Learn blouse embroidery, kurti designing or school uniform bulk orders to increase income.',
              type: 'learn',
              isRequired: false,
              resources: ['YouTube: Boutique Blouse Designs'],
              estimatedCost: '₹1,000 - ₹5,000',
              checklist: ['Identify 2 high-demand speciality services', 'Learn via YouTube or workshop', 'Add to WhatsApp price list', 'Promote on Instagram Reels'],
            },
            {
              title: 'Start selling on Meesho or local Facebook groups',
              description: 'List your custom stitching services on Meesho or local Facebook Marketplace.',
              type: 'marketing',
              isRequired: false,
              resources: ['https://www.meesho.com', 'https://www.facebook.com/marketplace'],
              estimatedCost: 'Free',
              checklist: ['Create seller account on Meesho', 'List 5 services with photos', 'Join 5 local Facebook women entrepreneurs groups', 'Post work photos weekly'],
            },
            {
              title: 'Hire a helper / train an apprentice',
              description: 'Once orders cross 50/month, train a local girl as apprentice to handle volume.',
              type: 'action',
              isRequired: false,
              resources: [],
              estimatedCost: '₹4,000 - ₹8,000/month',
              checklist: ['Identify a trainee from neighbours or family', 'Train in cutting and basic stitching', 'Assign finishing work to helper', 'Register under PMKVY for skilled labour support'],
            },
          ],
        },
      ],
    },
    // ── Tiffin Roadmap ─────────────────────────────────────────────────────────
    {
      businessIdeaId: tiffinIdea._id,
      title: 'Home Tiffin Service Roadmap',
      description: 'A step-by-step plan to launch a successful home tiffin delivery service and build a loyal customer base.',
      createdBy: adminId,
      phases: [
        {
          phaseNumber: 1,
          title: 'Phase 1: Planning & Compliance',
          description: 'Plan your menu, pricing and get the required food licence.',
          duration: 'Week 1-2',
          steps: [
            {
              title: 'Get FSSAI Basic Registration',
              description: 'Mandatory food licence for home-based food businesses. Apply online at FSSAI website. Free for small businesses.',
              type: 'legal',
              isRequired: true,
              resources: ['https://foscos.fssai.gov.in'],
              estimatedCost: '₹100 - ₹500',
              checklist: ['Gather Aadhaar, PAN and address proof', 'Apply on FoSCoS portal', 'Download registration certificate', 'Display certificate at kitchen'],
            },
            {
              title: 'Design weekly meal menu',
              description: 'Create a 7-day rotating menu with dal, sabzi, roti, rice and seasonal vegetables. Keep it simple and nutritious.',
              type: 'action',
              isRequired: true,
              resources: [],
              estimatedCost: 'No cost',
              checklist: ['List 20 Indian dishes you cook well', 'Create weekly Monday-Sunday menu', 'Include veg and non-veg options', 'Calculate per-tiffin food cost'],
            },
            {
              title: 'Fix pricing and tiffin packages',
              description: 'Offer monthly, weekly and daily packages. Standard rate ₹60-120 per tiffin in most Indian cities.',
              type: 'financial',
              isRequired: true,
              resources: [],
              estimatedCost: 'No cost',
              checklist: ['Survey local tiffin rates', 'Fix per-tiffin price with 30% margin', 'Create monthly subscription package (10% off)', 'Decide payment: UPI / cash in advance'],
            },
          ],
        },
        {
          phaseNumber: 2,
          title: 'Phase 2: Setup & Trial Run',
          description: 'Set up your kitchen for scale and do a pilot run.',
          duration: 'Week 3-4',
          steps: [
            {
              title: 'Upgrade kitchen equipment',
              description: 'Buy extra containers, tiffin boxes, insulated delivery bags and a large pressure cooker.',
              type: 'action',
              isRequired: true,
              resources: ['https://www.amazon.in/s?k=tiffin+delivery+bag'],
              estimatedCost: '₹3,000 - ₹8,000',
              checklist: ['Buy 25-30 steel tiffin containers', 'Get insulated delivery bags', 'Buy large cooker and extra utensils', 'Stock a week of dry provisions'],
            },
            {
              title: 'Do a 5-day pilot with 5 free customers',
              description: 'Cook for 5 test customers (friends, family, neighbours) for free and collect honest feedback.',
              type: 'action',
              isRequired: true,
              resources: [],
              estimatedCost: 'Food cost only (~₹500)',
              checklist: ['Select 5 pilot customers', 'Deliver for 5 consecutive days', 'Get written or voice feedback', 'Make recipe/quantity improvements'],
            },
          ],
        },
        {
          phaseNumber: 3,
          title: 'Phase 3: Launch & Customer Acquisition',
          description: 'Go live and fill your first 20 tiffin slots.',
          duration: 'Week 5-7',
          steps: [
            {
              title: 'Create WhatsApp Business & post in local groups',
              description: 'Share daily menu photos in local housing society groups, office groups and school parent groups.',
              type: 'marketing',
              isRequired: true,
              resources: ['https://business.whatsapp.com'],
              estimatedCost: 'Free',
              checklist: ['Create WhatsApp Business profile', 'Join 10+ local community groups', 'Post sample tiffin photos daily', 'Add "Order here" CTA message'],
            },
            {
              title: 'List on Zomato / Swiggy Genie',
              description: 'Apply as a home chef on Swiggy Daily or Zomato. Get discovery from thousands of local customers.',
              type: 'marketing',
              isRequired: false,
              resources: ['https://www.swiggy.com/partners', 'https://www.zomato.com/partner'],
              estimatedCost: '15-20% commission to platform',
              checklist: ['Apply as home cook on Swiggy Daily', 'Prepare 5 listing photos', 'Set minimum order and area limit', 'Enable weekday delivery only initially'],
            },
            {
              title: 'Corporate tie-up with nearby offices',
              description: 'Visit 10 small offices within 1-2 km and offer a bulk tiffin deal for their employees.',
              type: 'marketing',
              isRequired: false,
              resources: [],
              estimatedCost: 'No cost',
              checklist: ['Identify 10 small offices / coaching centres nearby', 'Prepare a printed sample menu', 'Offer 10-tiffin trial free for HR manager', 'Get bulk order contract signed'],
            },
          ],
        },
        {
          phaseNumber: 4,
          title: 'Phase 4: Scale & Systemise',
          description: 'Build systems to handle growth.',
          duration: 'Week 8-12',
          steps: [
            {
              title: 'Hire a delivery helper',
              description: 'Once you cross 30 tiffins, hire a delivery boy on part-time basis (₹300-500/day).',
              type: 'action',
              isRequired: false,
              resources: [],
              estimatedCost: '₹6,000 - ₹10,000/month',
              checklist: ['Post on local WhatsApp groups for delivery boy', 'Train for route and handling', 'Use Google Maps to optimise routes', 'Build a fixed delivery schedule'],
            },
            {
              title: 'Start monthly subscription model',
              description: 'Move customers to prepaid monthly subscriptions to ensure steady cash flow.',
              type: 'financial',
              isRequired: true,
              resources: [],
              estimatedCost: 'No cost',
              checklist: ['Create monthly subscription form', 'Collect advance payment by 25th of previous month', 'Offer Diwali / Holi special meal as retention bonus', 'Track active subscribers in Google Sheet'],
            },
          ],
        },
      ],
    },
    // ── Mobile Repair Roadmap ──────────────────────────────────────────────────
    {
      businessIdeaId: mobileIdea._id,
      title: 'Mobile Repair Shop Roadmap',
      description: 'Launch a profitable mobile phone repair shop from scratch in 60 days.',
      createdBy: adminId,
      phases: [
        {
          phaseNumber: 1,
          title: 'Phase 1: Training & Certification',
          description: 'Get hands-on mobile repair training.',
          duration: 'Week 1-4',
          steps: [
            {
              title: 'Join a mobile repair training course',
              description: 'Enrol in a 30-45 day course at a local technical institute or online. Learn to fix screens, batteries and software.',
              type: 'learn',
              isRequired: true,
              resources: ['https://www.nsdcindia.org', 'YouTube: Phone Repair Guru'],
              estimatedCost: '₹3,000 - ₹10,000',
              checklist: ['Research reputed local training centres', 'Enrol in course', 'Practice on 5 dead phones', 'Get course completion certificate'],
            },
            {
              title: 'Buy starter repair tool kit',
              description: 'Purchase professional mobile repair tools: screwdrivers, spudger set, suction cups, hot air gun, multimeter.',
              type: 'action',
              isRequired: true,
              resources: ['https://www.amazon.in/s?k=mobile+repair+tool+kit+professional'],
              estimatedCost: '₹3,000 - ₹8,000',
              checklist: ['Buy precision screwdriver set', 'Buy hot air rework station', 'Buy soldering iron and flux', 'Buy display testing tools'],
            },
          ],
        },
        {
          phaseNumber: 2,
          title: 'Phase 2: Shop Setup & Stocking',
          description: 'Find a location and stock initial spare parts.',
          duration: 'Week 5-6',
          steps: [
            {
              title: 'Rent a small shop in a busy market',
              description: 'A 100-150 sq ft shop near a bus stand, market or college is ideal. Negotiate a 1-month security deposit.',
              type: 'action',
              isRequired: true,
              resources: [],
              estimatedCost: '₹3,000 - ₹12,000/month rent + deposit',
              checklist: ['Scout 5 locations within budget', 'Sign rental agreement', 'Install work bench and shelving', 'Get electrical connection sorted'],
            },
            {
              title: 'Stock initial spare parts',
              description: 'Buy popular spare parts for top models: Redmi, Realme, Samsung, Vivo. Focus on screens and batteries.',
              type: 'financial',
              isRequired: true,
              resources: ['https://www.mspareparts.com', 'https://www.sparesguru.in'],
              estimatedCost: '₹15,000 - ₹30,000',
              checklist: ['Identify top 10 phone models in your area', 'Buy 5 screens for each popular model', 'Stock batteries and charging ports', 'Maintain inventory in notebook/Excel'],
            },
            {
              title: 'Get GST registration',
              description: 'GST registration is optional below ₹40 lakh but recommended for issuing proper invoices and bulk orders.',
              type: 'legal',
              isRequired: false,
              resources: ['https://www.gst.gov.in'],
              estimatedCost: 'Free',
              checklist: ['Consult local CA or tax consultant', 'Apply on GST portal', 'Get GSTIN number', 'Issue GST invoices for corporate repairs'],
            },
          ],
        },
        {
          phaseNumber: 3,
          title: 'Phase 3: Launch & Local Marketing',
          description: 'Open your shop and attract the first 50 customers.',
          duration: 'Week 7-9',
          steps: [
            {
              title: 'Create a Google Business listing',
              description: 'List your shop on Google Maps. This helps people find you when they search "mobile repair near me".',
              type: 'marketing',
              isRequired: true,
              resources: ['https://business.google.com'],
              estimatedCost: 'Free',
              checklist: ['Create Google Business Profile', 'Add shop photos, hours and contact', 'Ask 10 customers to leave Google reviews', 'Respond to all reviews'],
            },
            {
              title: 'Offer launch discount for first month',
              description: 'Give 10-15% off or free screen cleaning to attract initial customers and build reputation.',
              type: 'marketing',
              isRequired: false,
              resources: [],
              estimatedCost: 'No direct cost',
              checklist: ['Print launch offer banners', 'Distribute flyers in 500m radius', 'Post offer on local Facebook groups', 'Offer free diagnostics for first 30 days'],
            },
          ],
        },
        {
          phaseNumber: 4,
          title: 'Phase 4: Services Expansion & Loyalty',
          description: 'Add new services and build a loyal customer base.',
          duration: 'Week 10-12',
          steps: [
            {
              title: 'Expand to tablet and laptop repair',
              description: 'Learn basic laptop screen and keyboard replacement to double service offering.',
              type: 'learn',
              isRequired: false,
              resources: ['YouTube: Laptop Repair by TechRepairs India'],
              estimatedCost: '₹2,000 - ₹5,000 for training',
              checklist: ['Watch 20 laptop repair tutorials', 'Practice on 2-3 dead laptops', 'Add laptop repair to board', 'Stock basic laptop spare parts'],
            },
            {
              title: 'Start a mobile accessories corner',
              description: 'Sell covers, tempered glass, chargers and earphones. High margin, no technical skill required.',
              type: 'action',
              isRequired: false,
              resources: ['https://www.indiamart.com/proddetail/mobile-accessories-wholesale'],
              estimatedCost: '₹5,000 - ₹15,000 initial stock',
              checklist: ['Contact accessories wholesaler on IndiaMart', 'Stock top 20 accessories', 'Display them attractively near cash counter', 'Use as impulse purchase upsell'],
            },
          ],
        },
      ],
    },
    // ── Social Media Management Roadmap ───────────────────────────────────────
    {
      businessIdeaId: socialMediaIdea._id,
      title: 'Freelance Social Media Management Roadmap',
      description: 'Land your first clients and build a sustainable freelance social media business from scratch.',
      createdBy: adminId,
      phases: [
        {
          phaseNumber: 1,
          title: 'Phase 1: Skill Building',
          description: 'Master the tools and platforms needed to manage social media professionally.',
          duration: 'Week 1-3',
          steps: [
            {
              title: 'Learn Canva for graphic design',
              description: 'Master Canva to create posts, stories, reels thumbnails and banners for clients.',
              type: 'learn',
              isRequired: true,
              resources: ['https://www.canva.com/learn', 'YouTube: Canva Tutorial for Beginners'],
              estimatedCost: 'Free (Canva free plan)',
              checklist: ['Create Canva account', 'Complete 5 Canva tutorials', 'Design 10 sample social media posts', 'Build a Canva portfolio folder'],
            },
            {
              title: 'Learn Meta Business Suite & basic ads',
              description: 'Learn to schedule posts, reply to comments and run basic Facebook / Instagram ads.',
              type: 'learn',
              isRequired: true,
              resources: ['https://www.facebook.com/business/learn', 'Meta Blueprint free courses'],
              estimatedCost: 'Free',
              checklist: ['Complete Meta Blueprint fundamentals', 'Practice on your own business page', 'Run a ₹500 test ad for your profile', 'Learn how to read ad insights'],
            },
            {
              title: 'Set up your own professional Instagram page',
              description: 'Your personal Instagram is your portfolio. Post daily tips, case studies and before/after content.',
              type: 'marketing',
              isRequired: true,
              resources: [],
              estimatedCost: 'Free',
              checklist: ['Switch to Instagram professional account', 'Write keyword-rich bio', 'Post 12 pieces of content before pitching', 'Get to 100+ followers organically'],
            },
          ],
        },
        {
          phaseNumber: 2,
          title: 'Phase 2: Pricing & Packages',
          description: 'Define your services and price them correctly.',
          duration: 'Week 4',
          steps: [
            {
              title: 'Create service packages',
              description: 'Offer 3 clear packages: Starter (₹3,000/month), Growth (₹7,000/month), Premium (₹15,000/month).',
              type: 'financial',
              isRequired: true,
              resources: [],
              estimatedCost: 'No cost',
              checklist: ['Define deliverables for each package', 'Create a PDF package brochure in Canva', 'Set up payment via Razorpay or direct UPI', 'Decide minimum contract: 3 months'],
            },
          ],
        },
        {
          phaseNumber: 3,
          title: 'Phase 3: Getting First Clients',
          description: 'Land your first 2-3 paying clients using local networking.',
          duration: 'Week 5-8',
          steps: [
            {
              title: 'Approach local businesses in person',
              description: 'Walk into 20 local shops, restaurants and boutiques. Show them your portfolio and offer a free 7-day trial.',
              type: 'marketing',
              isRequired: true,
              resources: [],
              estimatedCost: 'No cost',
              checklist: ['Identify 50 local businesses with weak social media', 'Prepare printed portfolio / phone slideshow', 'Pitch 20 businesses per week', 'Convert 2-3 to paid clients'],
            },
            {
              title: 'Join freelance platforms',
              description: 'Create profiles on Internshala, Freelancer India and LinkedIn. Apply to 5 gigs per day.',
              type: 'marketing',
              isRequired: false,
              resources: ['https://internshala.com', 'https://www.freelancer.in', 'https://www.linkedin.com'],
              estimatedCost: 'Free (basic accounts)',
              checklist: ['Create Internshala freelancer profile', 'Upload portfolio samples', 'Apply to 5 social media jobs per day', 'Follow up within 24 hours'],
            },
          ],
        },
        {
          phaseNumber: 4,
          title: 'Phase 4: Retain & Scale',
          description: 'Keep your clients happy and expand to a small agency.',
          duration: 'Week 9-12',
          steps: [
            {
              title: 'Create monthly client reports',
              description: 'Send each client a simple 1-page monthly report showing follower growth, reach and enquiries generated.',
              type: 'action',
              isRequired: true,
              resources: [],
              estimatedCost: 'No cost',
              checklist: ['Design report template in Canva', 'Pull metrics from Meta Insights', 'Send report on 1st of each month', 'Schedule review call with each client'],
            },
            {
              title: 'Hire a part-time content creator',
              description: 'Once you have 5+ clients, hire a college student part-time to create Reels scripts and captions.',
              type: 'action',
              isRequired: false,
              resources: ['https://internshala.com/internships/social-media-internship'],
              estimatedCost: '₹5,000 - ₹8,000/month',
              checklist: ['Post internship on Internshala', 'Train intern on brand tone guidelines', 'Create content calendar template', 'Review all content before posting'],
            },
          ],
        },
      ],
    },
  ];

  const roadmaps = await Roadmap.insertMany(roadmapsData);
  console.log(`🗺️  Created ${roadmaps.length} roadmaps`);
  return roadmaps;
};

// ─── Seed resources ───────────────────────────────────────────────────────────

const seedResources = async (adminId, ideas) => {
  const resourcesData = [
    {
      title: 'How to Register Your Business in India (2024 Guide)',
      description: 'Step-by-step guide to Udyam registration, GST, and FSSAI for small Indian businesses.',
      type: 'guide',
      url: 'https://udyamregistration.gov.in',
      category: 'legal',
      duration: '20 min read',
      isApproved: true,
      uploadedBy: adminId,
      tags: ['udyam', 'registration', 'legal', 'MSME', 'india'],
      viewCount: 234,
    },
    {
      title: 'FSSAI Food Licence – Complete Application Guide',
      description: 'Everything you need to know about applying for a food business licence in India.',
      type: 'article',
      url: 'https://foscos.fssai.gov.in',
      category: 'legal',
      duration: '15 min read',
      isApproved: true,
      uploadedBy: adminId,
      tags: ['FSSAI', 'food licence', 'food business', 'legal'],
      viewCount: 187,
    },
    {
      title: 'Zero to ₹50,000/month: Tiffin Business Success Story',
      description: 'Video interview with a Pune homemaker who built a 60-tiffin-a-day operation from scratch.',
      type: 'video',
      url: 'https://www.youtube.com/watch?v=example-tiffin',
      category: 'mindset',
      duration: '22 min video',
      isApproved: true,
      uploadedBy: adminId,
      tags: ['tiffin', 'success story', 'women entrepreneur', 'food business'],
      viewCount: 512,
    },
    {
      title: 'Social Media Marketing for Indian Small Businesses',
      description: 'How to use WhatsApp, Facebook and Instagram to grow your local business without spending money on ads.',
      type: 'guide',
      url: 'https://www.facebook.com/business/learn',
      category: 'marketing',
      duration: '30 min read',
      isApproved: true,
      uploadedBy: adminId,
      tags: ['social media', 'marketing', 'WhatsApp business', 'india', 'free'],
      viewCount: 678,
    },
    {
      title: 'PM Mudra Yojana – Get a Business Loan of ₹50,000 to ₹10 Lakh',
      description: 'Complete guide to applying for MUDRA loans for small and micro businesses in India.',
      type: 'guide',
      url: 'https://www.mudra.org.in',
      category: 'finance',
      duration: '25 min read',
      isApproved: true,
      uploadedBy: adminId,
      tags: ['mudra loan', 'business loan', 'government scheme', 'finance', 'india'],
      viewCount: 892,
    },
    {
      title: 'Basic Bookkeeping for Home Businesses (Excel Template)',
      description: 'A free Excel sheet template to track income, expenses and profit for your home-based business.',
      type: 'template',
      url: 'https://docs.google.com/spreadsheets/example-bookkeeping',
      category: 'finance',
      duration: 'Template',
      isApproved: true,
      uploadedBy: adminId,
      tags: ['bookkeeping', 'accounting', 'Excel', 'template', 'finance'],
      viewCount: 345,
    },
    {
      title: '30-Day Business Launch Checklist',
      description: 'A printable day-by-day checklist to launch any small business in India within 30 days.',
      type: 'checklist',
      url: 'https://skilllaunch.example.com/resources/30-day-launch',
      category: 'operations',
      duration: 'Printable checklist',
      isApproved: true,
      uploadedBy: adminId,
      tags: ['checklist', 'launch', 'startup', '30 days', 'planning'],
      viewCount: 423,
    },
    {
      title: 'How to Price Your Products and Services Correctly',
      description: 'Learn cost-plus pricing, competitor analysis and value-based pricing for Indian small businesses.',
      type: 'article',
      url: 'https://skilllaunch.example.com/resources/pricing-guide',
      category: 'finance',
      duration: '18 min read',
      isApproved: true,
      uploadedBy: adminId,
      tags: ['pricing', 'profit margin', 'finance', 'business'],
      viewCount: 289,
    },
    {
      title: 'Skill India – Free Courses for Entrepreneurs',
      description: 'Access 100+ free certified skill development courses on the Skill India Digital platform.',
      type: 'guide',
      url: 'https://skillindia.gov.in',
      category: 'skills',
      duration: 'Multiple courses',
      isApproved: true,
      uploadedBy: adminId,
      tags: ['skill india', 'free courses', 'government', 'training', 'certification'],
      viewCount: 567,
    },
    {
      title: 'Power of One: Why Your Mindset is Your Biggest Business Asset',
      description: 'A motivational guide for first-generation entrepreneurs in rural and semi-urban India.',
      type: 'article',
      url: 'https://skilllaunch.example.com/resources/mindset-guide',
      category: 'mindset',
      duration: '12 min read',
      isApproved: true,
      uploadedBy: adminId,
      tags: ['mindset', 'motivation', 'entrepreneur', 'rural india', 'first generation'],
      viewCount: 198,
    },
    {
      title: 'Canva for Business: Design Beautiful Posts Without a Designer',
      description: 'Step-by-step video tutorial on using Canva to create professional marketing materials.',
      type: 'video',
      url: 'https://www.canva.com/learn/tutorials',
      category: 'tools',
      duration: '35 min video series',
      isApproved: true,
      uploadedBy: adminId,
      tags: ['canva', 'design', 'social media', 'marketing', 'tools'],
      viewCount: 741,
    },
    {
      title: 'WhatsApp Business – Complete Setup Guide for Indian Sellers',
      description: 'How to set up WhatsApp Business profile, catalogue, and automated messages to boost sales.',
      type: 'guide',
      url: 'https://business.whatsapp.com/resources',
      category: 'marketing',
      duration: '20 min read',
      isApproved: true,
      uploadedBy: adminId,
      tags: ['WhatsApp', 'WhatsApp business', 'catalogue', 'marketing', 'india'],
      viewCount: 834,
    },
  ];

  const resources = await Resource.insertMany(resourcesData);
  console.log(`📚 Created ${resources.length} resources`);
  return resources;
};

// ─── Main seed runner ──────────────────────────────────────────────────────────

const runSeed = async () => {
  try {
    await clearCollections();

    const users = await seedUsers();

    const adminUser = users.find((u) => u.role === 'admin');
    const priyaUser = users.find((u) => u.email === 'priya@skilllaunch.com');

    const [skills, ideas] = await Promise.all([
      seedSkills(),
      seedIdeas(adminUser._id),
    ]);

    const mentor = await seedMentor(priyaUser, adminUser._id);

    const [roadmaps, resources] = await Promise.all([
      seedRoadmaps(ideas, adminUser._id),
      seedResources(adminUser._id, ideas),
    ]);

    console.log('\n✅ Database seeded successfully!');
    console.log('─────────────────────────────────────────');
    console.log(`👤 Users:     ${users.length}`);
    console.log(`🎯 Skills:    ${skills.length}`);
    console.log(`💡 Ideas:     ${ideas.length}`);
    console.log(`🧑‍🏫 Mentors:   1`);
    console.log(`🗺️  Roadmaps:  ${roadmaps.length}`);
    console.log(`📚 Resources: ${resources.length}`);
    console.log('─────────────────────────────────────────');
    console.log('\n🔑 Login credentials:');
    console.log('  Admin:  admin@skilllaunch.com   / admin123');
    console.log('  Mentor: priya@skilllaunch.com   / mentor123');
    console.log('  User 1: ravi@example.com        / user1234');
    console.log('  User 2: meena@example.com       / user1234\n');

    await mongoose.disconnect();
    console.log('🔌 Disconnected from MongoDB');
    process.exit(0);
  } catch (err) {
    console.error('❌ Seed error:', err);
    await mongoose.disconnect();
    process.exit(1);
  }
};

connectAndSeed();
