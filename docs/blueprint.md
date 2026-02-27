# **App Name**: Vlad Bet

## Core Features:

- User Authentication & Profile: Secure user registration, login, password recovery, and management of user profiles, including personal data, transaction history, and activity logs. Implements user access levels (user, admin).
- Admin Panel (Core Management): A streamlined administrative dashboard for managing users (view, edit balance, ban/unban), and creating, editing, activating, or deactivating custom bets and their dynamic odds.
- Slot Machine Game Interface: An interactive user interface for the slot machine game, featuring advanced animations, configurable probabilities from the backend, and displaying spin history and win/loss statistics.
- Multiplayer Poker Room: Real-time multiplayer poker rooms via WebSockets for various modalities (e.g., Texas Hold'em), enabling player joining, displaying game state, blinds, and chat functionality.
- AI-Powered Poker Bots: Integrate intelligent poker bots with distinct personalities (aggressive, conservative) as a tool for new players or to fill tables. These bots make decisions based on real odds, table position, and can bluff, utilizing a local AI backend without external API dependencies.
- Custom Bet Placement: Users can view and place bets on custom events created by administrators, with dynamically updated odds and real-time status notifications for resolution.
- Real-time Balance & Transaction History: Display a user's current main and bonus balance, along with a detailed history of deposits, withdrawals, bets, and wins, reflecting real-time updates.

## Style Guidelines:

- A sophisticated dark color scheme inspired by 'Vegas nights' and high-stakes games. The primary color, a deep violet (#8026D9), will be used for interactive elements and brand accents. The background, a muted and desaturated variant, will be dark charcoal (#1F1825). A vibrant blue-violet (#5E5EF1) serves as an accent for call-to-action buttons and key highlights.
- The font for both headlines and body text will be 'Inter', a grotesque-style sans-serif. Its modern, machined, and neutral aesthetic provides excellent readability and a contemporary feel, suitable for the precision required in a betting platform.
- Utilize clean, modern, and stylized icons with clear metaphors related to gaming (cards, chips, slot reels, trophies) and platform functions (user profile, settings). Icons should maintain a dark-themed appearance with a subtle gradient or highlight where appropriate, in keeping with the chosen color palette.
- A responsive, card-based layout featuring a clear header with navigation and user balance, content sections for games and promotions, and footers for legal information. Focus on ample spacing and clean separation between elements for readability and easy navigation on various devices.
- Implement subtle, purposeful animations using Framer Motion. This includes smooth transitions for page changes, engaging micro-interactions for button clicks and form submissions, and dynamic effects for game elements (like slot spins or card movements) to enhance user experience without being distracting.