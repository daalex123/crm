# CRM System

A modern Customer Relationship Management (CRM) system built with Next.js, TypeScript, and Tailwind CSS. This system provides comprehensive customer, contact, deal, and task management capabilities with a clean, responsive interface.

## Features

### 🏠 Dashboard
- Overview statistics (customers, deals, revenue, tasks)
- Deals pipeline visualization
- Recent activities feed
- Key performance metrics

### 👥 Customer Management
- Complete customer profiles with company information
- Industry categorization
- Status tracking (active, inactive, prospect)
- Search and filtering capabilities

### 📞 Contact Management
- Individual contact profiles linked to customers
- Primary/secondary contact designation
- Position and department tracking
- Contact relationship management

### 💼 Deal Management
- Sales pipeline with multiple stages
- Deal value and probability tracking
- Expected vs actual close dates
- Customer and contact associations

### ✅ Task Management
- Task creation with priorities and due dates
- Multiple task types (call, email, meeting, follow-up)
- Status tracking (pending, in-progress, completed, cancelled)
- Overdue task highlighting

### 📊 Reports & Analytics
- Comprehensive reporting dashboard
- Win rate calculations
- Revenue tracking by month
- Task completion statistics
- Deals by stage analysis

### ⚙️ Settings
- User profile management
- Notification preferences
- Security settings
- System configuration

## Technology Stack

- **Frontend**: Next.js 15 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Icons**: Lucide React
- **Backend**: JSON files (temporary, ready for Supabase migration)
- **UI Components**: Custom components with Tailwind CSS

## Project Structure

```
src/
├── app/                    # Next.js App Router pages
│   ├── api/               # API routes
│   │   ├── customers/     # Customer CRUD operations
│   │   ├── deals/         # Deal management
│   │   ├── tasks/         # Task management
│   │   └── dashboard/     # Dashboard statistics
│   ├── customers/         # Customer management pages
│   ├── contacts/          # Contact management pages
│   ├── deals/             # Deal management pages
│   ├── tasks/             # Task management pages
│   ├── reports/           # Reports and analytics
│   └── settings/          # System settings
├── components/            # Reusable UI components
│   ├── layout/           # Layout components (sidebar, header)
│   ├── dashboard/        # Dashboard-specific components
│   └── ui/               # Basic UI components
├── data/                 # JSON data files
├── lib/                  # Utility functions and data access
└── types/                # TypeScript type definitions
```

## Getting Started

### Prerequisites
- Node.js 18+ 
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd CRM
```

2. Install dependencies:
```bash
npm install
```

3. Install additional UI dependencies:
```bash
npm install lucide-react class-variance-authority clsx tailwind-merge
```

4. Start the development server:
```bash
npm run dev
```

5. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Data Structure

### Customer
- Basic information (name, email, phone, company)
- Address details
- Industry classification
- Status tracking
- Creation and update timestamps

### Contact
- Personal information (first name, last name, email, phone)
- Professional details (position, department)
- Customer association
- Primary contact designation

### Deal
- Deal information (title, description, value)
- Pipeline stage tracking
- Probability assessment
- Close date management
- Customer and contact associations

### Task
- Task details (title, description, type)
- Priority and status tracking
- Due date management
- Assignment to users
- Customer/deal associations

## API Endpoints

### Customers
- `GET /api/customers` - Get all customers
- `POST /api/customers` - Create new customer
- `GET /api/customers/[id]` - Get customer by ID
- `PUT /api/customers/[id]` - Update customer
- `DELETE /api/customers/[id]` - Delete customer

### Deals
- `GET /api/deals` - Get all deals
- `POST /api/deals` - Create new deal

### Tasks
- `GET /api/tasks` - Get all tasks
- `POST /api/tasks` - Create new task

### Dashboard
- `GET /api/dashboard` - Get dashboard statistics

## Future Enhancements

### Supabase Integration
The system is designed to easily migrate from JSON files to Supabase:

1. **Database Schema**: All TypeScript interfaces are ready for Supabase table creation
2. **API Routes**: Can be updated to use Supabase client instead of JSON file operations
3. **Authentication**: Ready for Supabase Auth integration
4. **Real-time Updates**: Can leverage Supabase real-time subscriptions

### Additional Features
- User authentication and authorization
- Advanced reporting with charts and graphs
- Email integration
- Calendar integration
- Mobile responsiveness improvements
- Bulk operations
- Data export/import
- Advanced search and filtering
- Custom fields and tags
- Activity logging and audit trails

## Development

### Adding New Features
1. Define TypeScript interfaces in `src/types/index.ts`
2. Create JSON data files in `src/data/`
3. Implement data access functions in `src/lib/data.ts`
4. Create API routes in `src/app/api/`
5. Build UI components in `src/components/`
6. Create pages in `src/app/`

### Styling Guidelines
- Use Tailwind CSS for all styling
- Follow the existing component patterns
- Maintain consistent spacing and typography
- Use the established color scheme
- Ensure responsive design

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For support and questions, please open an issue in the repository or contact the development team.