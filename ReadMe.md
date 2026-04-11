# Mock Bank Demo
This project is a lightweight demonstration of a mock banking system. It provides core banking functionalities, including account creation, fund deposits and withdrawals, and balance inquiries. The purpose of this demo is to showcase a simple service-oriented architecture and basic financial operations in a controlled environment.

# Tech Stack
This demo is built using a modern development stack:
- Node.js for the runtime environment
- TypeScript for type-safe development
- Docker for containerization and easy deployment

These technologies are combined to create a scalable and easy-to-run starter project.

# How to Run the Demo
1. Navigate to the root directory of the project.
2. Start each service individually by running the following commands in separate terminals:
   ```bash
   cd account-service
   npm run dev
   ```
   
   ```bash
   cd balance-service
   npm run dev
   ```

   ```bash
   cd client-interface
   npm run dev
   ```
3. Ensure all services are running before interacting with the application.
