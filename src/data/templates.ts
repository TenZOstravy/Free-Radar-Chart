import type { Template } from '@/types';

const t = (
  name: string,
  category: string,
  description: string,
  attributes: string[],
  items: string[],
): Template => ({ name, category, description, attributes, items });

export const TEMPLATES: Template[] = [
  // Business & strategy
  t('SaaS vendor matrix', 'Business & strategy', 'Compare tools against the criteria your team actually cares about.', ['Ease of use', 'Features', 'Support', 'Value', 'Security'], ['Linear', 'Notion', 'Asana']),
  t('Startup pitch scorecard', 'Business & strategy', 'Pressure-test a pitch across the dimensions investors probe first.', ['Market', 'Team', 'Product', 'Traction', 'Moat'], ['Seed startup', 'Series A startup', 'Incumbent']),
  t('Market entry assessment', 'Business & strategy', 'Weigh new markets on demand, friction, and cost before expanding.', ['Demand', 'Competition', 'Regulation', 'Cost', 'Channel fit'], ['Germany', 'Japan', 'Brazil']),
  t('Acquisition target review', 'Business & strategy', 'Size up potential acquisitions on quality and fit.', ['Revenue quality', 'Retention', 'Tech debt', 'Team strength', 'Synergies'], ['Target A', 'Target B', 'Target C']),
  t('Business model comparison', 'Business & strategy', 'See how revenue models stack up on economics.', ['Margin', 'Scalability', 'Predictability', 'Capital need', 'Defensibility'], ['Subscription', 'Marketplace', 'Services']),
  t('Supplier evaluation', 'Business & strategy', 'Pick a supplier with a clear view of quality and reliability.', ['Quality', 'Price', 'Lead time', 'Reliability', 'Flexibility'], ['Supplier North', 'Supplier East', 'Supplier South']),
  t('Channel partner fit', 'Business & strategy', 'Compare partners on reach, margin, and commitment.', ['Reach', 'Brand alignment', 'Margin', 'Commitment', 'Support'], ['Reseller', 'Agency', 'Distributor']),
  t('Investment portfolio balance', 'Business & strategy', 'Check a portfolio across growth, risk, and liquidity.', ['Growth', 'Income', 'Risk', 'Liquidity', 'Diversification'], ['Equities', 'Bonds', 'Real assets']),
  t('Pricing tier value', 'Business & strategy', 'Make sure each pricing tier earns its place.', ['Breadth', 'Support', 'Integrations', 'Price', 'Premium feel'], ['Starter', 'Growth', 'Enterprise']),
  t('Expansion site shortlist', 'Business & strategy', 'Score new locations before signing a lease.', ['Foot traffic', 'Rent', 'Visibility', 'Demographics', 'Competition'], ['Downtown', 'Riverside', 'Airport']),
  t('Board deck clarity', 'Business & strategy', 'Review the story your board deck tells.', ['Narrative', 'Metrics', 'Asks', 'Visuals', 'Length'], ['Q1 deck', 'Q2 deck', 'Annual review']),
  t('Partner negotiation readiness', 'Business & strategy', 'Know your leverage before the next call.', ['Leverage', 'Alternatives', 'Clarity', 'Timing', 'Relationship'], ['Deal A', 'Deal B', 'Deal C']),

  // Product & design
  t('Product scorecard', 'Product & design', 'Create a quick shared view of product quality.', ['Usability', 'Performance', 'Design', 'Reliability', 'Delight'], ['Version 1', 'Version 2', 'Competitor']),
  t('Feature prioritization', 'Product & design', 'Rank upcoming features on value and strategic fit.', ['Impact', 'Effort', 'Confidence', 'Reach', 'Strategic fit'], ['Feature A', 'Feature B', 'Feature C']),
  t('App UX audit', 'Product & design', 'Spot the rough edges across your surfaces.', ['Onboarding', 'Navigation', 'Accessibility', 'Speed', 'Visual polish'], ['iOS app', 'Android app', 'Web app']),
  t('Design system maturity', 'Product & design', 'Measure how far your design system has come.', ['Tokens', 'Components', 'Docs', 'Adoption', 'Tooling'], ['Team A', 'Team B', 'Team C']),
  t('Prototype comparison', 'Product & design', 'Choose between concepts with shared criteria.', ['Clarity', 'Flow', 'Visual appeal', 'Feasibility', 'Feedback'], ['Concept A', 'Concept B', 'Concept C']),
  t('Device comparison', 'Product & design', 'Compare hardware on the things people notice.', ['Display', 'Battery', 'Performance', 'Camera', 'Value'], ['Phone X', 'Phone Y', 'Phone Z']),
  t('Release readiness', 'Product & design', 'Check readiness before shipping the next release.', ['Test coverage', 'Stability', 'Docs', 'Rollout plan', 'Support'], ['Web release', 'Mobile release', 'API release']),
  t('Onboarding flow review', 'Product & design', 'Find friction in the first-run experience.', ['Steps', 'Clarity', 'Time', 'Drop-off risk', 'Delight'], ['Flow A', 'Flow B', 'Flow C']),
  t('Accessibility check', 'Product & design', 'Audit key screens against accessibility basics.', ['Contrast', 'Keyboard', 'Screen reader', 'Motion', 'Forms'], ['Homepage', 'Checkout', 'Settings']),
  t('Dashboard usability', 'Product & design', 'Compare dashboard layouts for everyday work.', ['Scanability', 'Density', 'Filters', 'Drill-down', 'Clarity'], ['Layout A', 'Layout B', 'Layout C']),
  t('Mobile navigation review', 'Product & design', 'Evaluate navigation patterns on small screens.', ['Discoverability', 'Thumb reach', 'Tabs', 'Search', 'Back flow'], ['Tab bar', 'Drawer', 'Top tabs']),
  t('Empty state quality', 'Product & design', 'Make first-run moments feel helpful instead of blank.', ['Clarity', 'Guidance', 'Visual pull', 'Tone', 'Action'], ['Dashboard', 'Inbox', 'Library']),

  // Marketing
  t('Brand personality', 'Marketing', 'Align your team around a memorable brand direction.', ['Friendly', 'Bold', 'Premium', 'Playful', 'Trustworthy'], ['Current', 'North star', 'Competitor']),
  t('Campaign comparison', 'Marketing', 'See which campaign strategy pulls its weight.', ['Reach', 'Engagement', 'Conversion', 'Cost', 'Brand lift'], ['Launch campaign', 'Always-on', 'Influencer']),
  t('Social channel fit', 'Marketing', 'Pick the channel that fits your audience and effort.', ['Reach', 'Engagement', 'Effort', 'Cost', 'Conversion'], ['Instagram', 'LinkedIn', 'TikTok']),
  t('Content pillar health', 'Marketing', 'Balance your editorial pillars on impact and freshness.', ['Search value', 'Authority', 'Shareability', 'Effort', 'Freshness'], ['Guides', 'Case studies', 'Opinion']),
  t('Landing page score', 'Marketing', 'Score variations before splitting traffic.', ['Clarity', 'Proof', 'Visual pull', 'Trust', 'CTA strength'], ['Page A', 'Page B', 'Page C']),
  t('Brand voice attributes', 'Marketing', 'Keep your tone consistent everywhere you write.', ['Direct', 'Warm', 'Expert', 'Witty', 'Inspiring'], ['Today', 'Target', 'Benchmark']),
  t('Segmentation fit', 'Marketing', 'Decide which audience deserves the next campaign.', ['Size', 'Growth', 'Willingness to pay', 'Reachability', 'Fit'], ['SMB', 'Mid-market', 'Enterprise']),
  t('Email campaign health', 'Marketing', 'Compare email programs across the whole funnel.', ['Open rate', 'Click rate', 'Unsubscribes', 'Conversions', 'Revenue'], ['Welcome series', 'Newsletter', 'Promo blast']),
  t('Launch channel mix', 'Marketing', 'Balance the channels for an upcoming launch.', ['Reach', 'Cost', 'Speed', 'Trust', 'Control'], ['Community', 'Press', 'Paid ads']),
  t('Product positioning check', 'Marketing', 'Find a claim that is both sharp and credible.', ['Differentiation', 'Relevance', 'Proof', 'Memorability', 'Clarity'], ['Positioning A', 'Positioning B', 'Positioning C']),
  t('Event sponsorship value', 'Marketing', 'Judge sponsorships on what they give back.', ['Audience fit', 'Exposure', 'Cost', 'Networking', 'Content'], ['Conference', 'Meetup', 'Charity gala']),

  // Work & teams
  t('Job candidate comparison', 'Work & teams', 'Make a confident hiring decision with a clear skills snapshot.', ['Communication', 'Experience', 'Problem solving', 'Leadership', 'Culture fit'], ['Candidate A', 'Candidate B', 'Candidate C']),
  t('Team skill matrix', 'Work & teams', 'See where each squad is strong and where to grow.', ['Design', 'Frontend', 'Backend', 'Data', 'Ops'], ['Squad Alpha', 'Squad Beta', 'Squad Gamma']),
  t('Project health check', 'Work & teams', 'A quick pulse check on active projects.', ['Scope clarity', 'Pace', 'Quality', 'Budget', 'Morale'], ['Project Atlas', 'Project Nova', 'Project Orbit']),
  t('Meeting audit', 'Work & teams', 'Decide which recurring meetings actually earn their time.', ['Purpose', 'Attendance', 'Length', 'Output', 'Energy'], ['Standup', 'Planning', 'All-hands']),
  t('Manager review', 'Work & teams', 'Gather balanced feedback on leadership.', ['Clarity', 'Support', 'Feedback', 'Growth', 'Recognition'], ['Manager A', 'Manager B', 'Manager C']),
  t('Employer offering', 'Work & teams', 'Benchmark your offer against the alternatives.', ['Pay', 'Flexibility', 'Growth', 'Culture', 'Benefits'], ['Ours', 'Startup offer', 'Corporate offer']),
  t('Remote work readiness', 'Work & teams', 'Spot gaps in how teams collaborate remotely.', ['Async habits', 'Tooling', 'Documentation', 'Trust', 'Rituals'], ['Engineering', 'Sales', 'Support']),
  t('Workshop format check', 'Work & teams', 'Design a session people will actually enjoy.', ['Engagement', 'Learning', 'Output', 'Energy', 'Time'], ['In-person', 'Hybrid', 'Remote']),
  t('Team ritual review', 'Work & teams', 'Keep the rituals that bring people closer.', ['Value', 'Cadence', 'Inclusion', 'Fun', 'Effort'], ['Weekly demo', 'Book club', 'Retro']),
  t('Role scope comparison', 'Work & teams', 'Clarify how roles overlap and where they diverge.', ['Ownership', 'Breadth', 'Autonomy', 'Impact', 'Focus'], ['Role A', 'Role B', 'Role C']),
  t('Office day design', 'Work & teams', 'Make in-office days worth the commute.', ['Collaboration', 'Focus', 'Energy', 'Setup', 'Food'], ['Monday', 'Wednesday', 'Friday']),

  // Technology
  t('Cloud provider comparison', 'Technology', 'Weigh the big three on your workload priorities.', ['Compute', 'Managed services', 'Cost', 'Reliability', 'Ecosystem'], ['AWS', 'Google Cloud', 'Azure']),
  t('Frontend framework check', 'Technology', 'Compare frameworks for your next product.', ['Speed', 'DX', 'Ecosystem', 'Maintainability', 'Learning curve'], ['React', 'Svelte', 'Vue']),
  t('Database fit', 'Technology', 'Pick a data store that matches access patterns.', ['Speed', 'Scalability', 'Consistency', 'Operations', 'Cost'], ['Postgres', 'MongoDB', 'DynamoDB']),
  t('Security posture', 'Technology', 'Review security foundations across your systems.', ['Authentication', 'Encryption', 'Monitoring', 'Patching', 'Backup'], ['Internal tools', 'Customer portal', 'Public API']),
  t('Observability stack', 'Technology', 'Choose tooling that helps you sleep at night.', ['Traces', 'Metrics', 'Logs', 'Alerts', 'Cost'], ['Vendor A', 'Vendor B', 'Vendor C']),
  t('Framework benchmark', 'Technology', 'Compare build tools on speed and stability.', ['Build speed', 'Bundle size', 'Developer experience', 'Ecosystem', 'Stability'], ['Vite', 'Webpack', 'Parcel']),
  t('API design review', 'Technology', 'Hold your API to high standards.', ['Consistency', 'Docs', 'Performance', 'Error handling', 'Versioning'], ['Users API', 'Billing API', 'Search API']),
  t('Open source project health', 'Technology', 'Evaluate a dependency before adopting it.', ['Docs', 'Activity', 'Community', 'Tests', 'Adoption'], ['Library A', 'Library B', 'Library C']),
  t('AI model comparison', 'Technology', 'Compare models across quality and cost.', ['Quality', 'Speed', 'Cost', 'Context', 'Safety'], ['Model A', 'Model B', 'Model C']),
  t('Hosting platform fit', 'Technology', 'Match hosting to the shape of your app.', ['Deploy speed', 'Edge reach', 'Cost', 'DX', 'Scaling'], ['Platform A', 'Platform B', 'Platform C']),
  t('Automation tool review', 'Technology', 'Compare workflow tools for your ops team.', ['Triggers', 'Integrations', 'Reliability', 'Cost', 'Learning curve'], ['Tool A', 'Tool B', 'Tool C']),
  t('Mobile framework check', 'Technology', 'Pick a cross-platform approach you can live with.', ['Performance', 'Tooling', 'UI fidelity', 'Ecosystem', 'Release speed'], ['Native', 'React Native', 'Flutter']),

  // Health & fitness
  t('Fitness profile', 'Health & fitness', 'Track a balanced picture of your training progress.', ['Strength', 'Cardio', 'Mobility', 'Recovery', 'Consistency'], ['This month', 'Last month', 'Goal']),
  t('Training blend', 'Health & fitness', 'Shape a plan that covers the bases.', ['Volume', 'Intensity', 'Variety', 'Recovery', 'Fun'], ['Current plan', 'Balanced plan', 'Peak plan']),
  t('Wellness balance', 'Health & fitness', 'See how the week adds up across wellbeing basics.', ['Sleep', 'Nutrition', 'Movement', 'Stress', 'Social'], ['Weekdays', 'Weekends', 'Ideal']),
  t('Marathon readiness', 'Health & fitness', 'Track the build toward race day.', ['Endurance', 'Speed', 'Strength', 'Fueling', 'Recovery'], ['Week 8', 'Week 12', 'Race week']),
  t('Home gym essentials', 'Health & fitness', 'Pick equipment that earns its floor space.', ['Versatility', 'Cost', 'Space', 'Durability', 'Fun'], ['Dumbbells', 'Bands', 'Kettlebell']),
  t('Recovery routine', 'Health & fitness', 'See which recovery habits do the most for you.', ['Sleep quality', 'Mobility', 'Stress relief', 'Soreness', 'Energy'], ['Stretch', 'Foam roll', 'Sauna']),
  t('Nutrition plate', 'Health & fitness', 'Balance meals across the day.', ['Protein', 'Fiber', 'Vitamins', 'Energy', 'Enjoyment'], ['Breakfast', 'Lunch', 'Dinner']),
  t('Sleep routine', 'Health & fitness', 'Compare how consistent your nights are.', ['Consistency', 'Duration', 'Environment', 'Wind-down', 'Morning energy'], ['Weeknights', 'Weekends', 'Travel']),
  t('Weekly training split', 'Health & fitness', 'Find the split that fits your life.', ['Frequency', 'Balance', 'Progress', 'Fatigue', 'Enjoyment'], ['Push-pull-legs', 'Upper-lower', 'Full body']),
  t('Hydration and caffeine', 'Health & fitness', 'Keep energy steady without the crash.', ['Hydration', 'Timing', 'Energy', 'Sleep impact', 'Focus'], ['Morning', 'Afternoon', 'Evening']),

  // Food & drink
  t('Coffee tasting', 'Food & drink', 'Map flavor notes and find your next favorite roast.', ['Aroma', 'Acidity', 'Body', 'Sweetness', 'Finish'], ['Ethiopia', 'Colombia', 'Sumatra']),
  t('Dish pairing', 'Food & drink', 'Balance a menu across flavors and textures.', ['Richness', 'Spice', 'Acidity', 'Texture', 'Balance'], ['Sushi', 'Curry', 'Pasta']),
  t('Restaurant shortlist', 'Food & drink', 'Compare options before booking the table.', ['Food', 'Service', 'Ambience', 'Value', 'Location'], ['Bistro One', 'Trattoria Two', 'Cafe Three']),
  t('Tea profile', 'Food & drink', 'Explore teas by aroma and body.', ['Aroma', 'Astringency', 'Sweetness', 'Body', 'Aftertaste'], ['Green tea', 'Oolong', 'Black tea']),
  t('Hot sauce heat check', 'Food & drink', 'Find a sauce that brings flavor with the heat.', ['Heat', 'Flavor', 'Versatility', 'Texture', 'Value'], ['Sauce A', 'Sauce B', 'Sauce C']),
  t('Meal prep plan', 'Food & drink', 'See which prep plan fits your week.', ['Prep time', 'Cost', 'Nutrition', 'Variety', 'Reheat quality'], ['Plan A', 'Plan B', 'Plan C']),
  t('Chocolate bar review', 'Food & drink', 'Compare bars on depth and texture.', ['Sweetness', 'Cocoa depth', 'Melt', 'Texture', 'Value'], ['Dark 85%', 'Milk', 'Single origin']),
  t('Bread comparison', 'Food & drink', 'Compare loaves for your weekly bake.', ['Crust', 'Crumb', 'Flavor', 'Keep time', 'Effort'], ['Sourdough', 'Baguette', 'Rye']),

  // Games & fiction
  t('RPG character stats', 'Games & fiction', 'Compare the core abilities of your favorite heroes.', ['Strength', 'Dexterity', 'Intelligence', 'Vitality', 'Luck'], ['Knight', 'Mage', 'Ranger']),
  t('Game balance check', 'Games & fiction', 'Spot strengths and gaps across your classes.', ['Damage', 'Defense', 'Range', 'Speed', 'Utility'], ['Vanguard', 'Striker', 'Support']),
  t('Hero tier list', 'Games & fiction', 'Compare heroes on what wins games.', ['Lane control', 'Teamfight', 'Mobility', 'Durability', 'Skill ceiling'], ['Hero A', 'Hero B', 'Hero C']),
  t('Football team profile', 'Games & fiction', 'See how clubs measure up on the pitch.', ['Attack', 'Defense', 'Midfield', 'Set pieces', 'Bench depth'], ['Club North', 'Club East', 'Club South']),
  t('Party composition', 'Games & fiction', 'Plan a party that survives every encounter.', ['Damage', 'Healing', 'Crowd control', 'Utility', 'Survivability'], ['Balanced party', 'Glass cannon', 'Turtle']),
  t('Fantasy species traits', 'Games & fiction', 'Balance fantasy species across classic traits.', ['Strength', 'Agility', 'Endurance', 'Arcana', 'Charm'], ['Human', 'Elf', 'Dwarf']),
  t('Story world depth', 'Games & fiction', 'Compare worlds you are building or exploring.', ['Lore', 'Characters', 'Conflict', 'Mystery', 'Charm'], ['World A', 'World B', 'World C']),
  t('Speedster comparison', 'Games & fiction', 'Compare rides on speed and style.', ['Acceleration', 'Top speed', 'Handling', 'Braking', 'Style'], ['Bike A', 'Bike B', 'Bike C']),

  // Education
  t('Skill self-assessment', 'Education', 'Map where you are now against where you want to be.', ['Theory', 'Practice', 'Confidence', 'Speed', 'Retention'], ['Now', 'In 3 months', 'Target']),
  t('Course comparison', 'Education', 'Choose a course that fits how you learn.', ['Depth', 'Format', 'Mentor', 'Community', 'Price'], ['Course A', 'Course B', 'Course C']),
  t('Study method check', 'Education', 'Find the study habits that stick.', ['Retention', 'Focus', 'Time', 'Enjoyment', 'Scalability'], ['Reading', 'Flashcards', 'Teaching']),
  t('STEM subject strength', 'Education', 'Compare class performance across core subjects.', ['Math', 'Physics', 'Chemistry', 'Biology', 'Coding'], ['Class A', 'Class B', 'Class C']),
  t('University shortlist', 'Education', 'Compare programs beyond the rankings.', ['Program', 'Faculty', 'Location', 'Cost', 'Campus life'], ['Uni A', 'Uni B', 'Uni C']),
  t('Language learning profile', 'Education', 'See which skills to practice next.', ['Reading', 'Listening', 'Speaking', 'Writing', 'Vocabulary'], ['Spanish', 'French', 'German']),

  // Personal & lifestyle
  t('City shortlist', 'Personal & lifestyle', 'Compare places to live on what matters to you.', ['Cost', 'Walkability', 'Jobs', 'Weather', 'Culture'], ['Lisbon', 'Berlin', 'Austin']),
  t('Home office setup', 'Personal & lifestyle', 'Set up a workspace that works for you.', ['Comfort', 'Focus', 'Lighting', 'Noise', 'Aesthetic'], ['Desk setup', 'Window spot', 'Studio']),
  t('Travel destination', 'Personal & lifestyle', 'Pick the next trip with a clear head.', ['Nature', 'Food', 'Culture', 'Cost', 'Access'], ['Kyoto', 'Iceland', 'Mexico City']),
  t('Savings pot balance', 'Personal & lifestyle', 'Balance your savings across goals.', ['Growth', 'Liquidity', 'Safety', 'Purpose', 'Flexibility'], ['Emergency fund', 'Index fund', 'Cash']),
  t('Day planner balance', 'Personal & lifestyle', 'Design a day that leaves you energized.', ['Focus time', 'Meetings', 'Movement', 'Social', 'Rest'], ['Typical day', 'Ideal day', 'Travel day']),
  t('Hobby comparison', 'Personal & lifestyle', 'Compare hobbies on what you want out of them.', ['Challenge', 'Social', 'Cost', 'Calm', 'Progress'], ['Climbing', 'Painting', 'Running']),
  t('Weekend reset', 'Personal & lifestyle', 'Plan a weekend that actually recharges you.', ['Rest', 'Movement', 'Outdoors', 'Friends', 'Chores'], ['Slow weekend', 'Active weekend', 'Social weekend']),
  t('Big purchase checklist', 'Personal & lifestyle', 'Think through a big purchase from every angle.', ['Need', 'Cost', 'Quality', 'Longevity', 'Joy'], ['Option A', 'Option B', 'Option C']),
];

export const TEMPLATE_CATEGORIES = [
  'All templates',
  ...Array.from(new Set(TEMPLATES.map((template) => template.category))),
];

export const TOPIC_PICKS = [
  'Product scorecard',
  'RPG character stats',
  'Job candidate comparison',
  'Coffee tasting',
  'Fitness profile',
  'SaaS vendor matrix',
  'Brand personality',
  'City shortlist',
  'Travel destination',
  'Cloud provider comparison',
  'Landing page score',
  'Team skill matrix',
];

export function findTemplate(name: string): Template | undefined {
  return TEMPLATES.find((template) => template.name === name);
}
