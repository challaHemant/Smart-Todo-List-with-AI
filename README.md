# Smart Todo List with AI - Full Stack Application

A comprehensive task management system with AI-powered prioritization, deadline suggestions, and context-aware recommendations.

## 🚀 Features

### Core Functionality
- **Smart Task Management**: Create, edit, and manage tasks with AI-powered suggestions
- **Priority Scoring**: AI analyzes task urgency and assigns priority scores (0-100)
- **Context-Aware Analysis**: Input daily context from WhatsApp, emails, and notes
- **Intelligent Recommendations**: AI suggests tasks, deadlines, and categories based on context
- **Advanced Filtering**: Filter by status, priority, category, and search terms
- **Analytics Dashboard**: Track productivity patterns and completion rates

### AI Integration
- **Task Prioritization**: Automatic priority scoring based on context and urgency
- **Deadline Suggestions**: AI recommends realistic deadlines based on task complexity
- **Context Analysis**: Sentiment analysis and keyword extraction from daily inputs
- **Smart Categories**: Auto-suggest categories based on task content
- **Productivity Insights**: Weekly patterns and optimization recommendations

## 🛠 Tech Stack

### Frontend (Current Implementation)
- **Next.js 13+** with App Router
- **TypeScript** for type safety
- **Tailwind CSS** for styling
- **shadcn/ui** component library
- **Lucide React** for icons

### Backend (To Be Implemented)
- **Django REST Framework** (Python)
- **PostgreSQL** database
- **AI Integration** with OpenAI/Claude/Gemini API
- **Local file storage** for uploads

## 📁 Project Structure

```
smart-todo-app/
├── app/
│   ├── page.tsx              # Main dashboard
│   ├── context/page.tsx      # Context input interface
│   ├── analytics/page.tsx    # Analytics dashboard
│   ├── layout.tsx           # Root layout
│   └── globals.css          # Global styles
├── components/ui/           # shadcn/ui components
├── lib/
│   └── utils.ts            # Utility functions
└── README.md
```

## 🎨 Design Features

- **Modern UI**: Clean, professional interface with hover effects
- **Priority Color Coding**: Visual priority indicators (red/yellow/green)
- **Responsive Design**: Mobile-optimized layouts
- **Micro-interactions**: Smooth animations and loading states
- **Dark Mode Ready**: Prepared for theme switching

## 🔧 Setup Instructions

### Frontend Setup (Current)
```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build
```

### Backend Setup (Django - To Be Implemented)

1. **Create Virtual Environment**
```bash
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

2. **Install Dependencies**
```bash
pip install django djangorestframework psycopg2-binary python-decouple requests openai anthropic
```

3. **Django Project Structure**
```
backend/
├── manage.py
├── requirements.txt
├── smart_todo/
│   ├── settings.py
│   ├── urls.py
│   └── wsgi.py
├── tasks/
│   ├── models.py
│   ├── views.py
│   ├── serializers.py
│   └── urls.py
├── context/
│   ├── models.py
│   ├── views.py
│   └── ai_analysis.py
└── ai_module/
    ├── task_analyzer.py
    ├── priority_scorer.py
    └── deadline_predictor.py
```

## 🗄 Database Schema

### Tasks Table
```sql
CREATE TABLE tasks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(200) NOT NULL,
    description TEXT,
    category_id UUID REFERENCES categories(id),
    priority_score INTEGER CHECK (priority_score >= 0 AND priority_score <= 100),
    deadline DATE,
    status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'completed')),
    ai_suggested BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);
```

### Context Entries Table
```sql
CREATE TABLE context_entries (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    content TEXT NOT NULL,
    source_type VARCHAR(20) CHECK (source_type IN ('whatsapp', 'email', 'notes', 'calendar')),
    timestamp TIMESTAMP DEFAULT NOW(),
    processed_insights JSONB,
    ai_analysis JSONB
);
```

### Categories Table
```sql
CREATE TABLE categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) UNIQUE NOT NULL,
    usage_frequency INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT NOW()
);
```

## 🔗 API Endpoints

### Task Management
- `GET /api/tasks/` - Retrieve all tasks
- `POST /api/tasks/` - Create new task
- `PUT /api/tasks/{id}/` - Update task
- `DELETE /api/tasks/{id}/` - Delete task

### Context Analysis
- `GET /api/context/` - Get context entries
- `POST /api/context/` - Add context entry
- `POST /api/context/analyze/` - Analyze context and get AI suggestions

### AI Integration
- `POST /api/ai/prioritize/` - Get AI priority scoring
- `POST /api/ai/suggest-deadline/` - Get deadline suggestions
- `POST /api/ai/categorize/` - Get category suggestions

## 🤖 AI Module Functions

### Task Analyzer (`ai_module/task_analyzer.py`)
```python
class TaskAnalyzer:
    def analyze_context(self, context_entries):
        """Analyze daily context for task insights"""
        pass
    
    def suggest_tasks(self, context_data):
        """Generate task suggestions from context"""
        pass
    
    def extract_keywords(self, text):
        """Extract relevant keywords from text"""
        pass
```

### Priority Scorer (`ai_module/priority_scorer.py`)
```python
class PriorityScorer:
    def score_task(self, task_data, context_data):
        """Calculate priority score (0-100) for task"""
        pass
    
    def rank_tasks(self, task_list):
        """Rank tasks by calculated priority"""
        pass
```

### Deadline Predictor (`ai_module/deadline_predictor.py`)
```python
class DeadlinePredictor:
    def suggest_deadline(self, task_data, workload_data):
        """Suggest realistic deadline for task"""
        pass
    
    def analyze_workload(self, user_tasks):
        """Analyze current workload capacity"""
        pass
```

## 🔐 Environment Variables

Create `.env` file in backend:
```env
SECRET_KEY=your-django-secret-key
DEBUG=True
DATABASE_URL=postgresql://user:password@localhost:5432/smart_todo
OPENAI_API_KEY=your-openai-api-key
CLAUDE_API_KEY=your-claude-api-key
```

## 📊 Sample AI Analysis Output

```json
{
  "task_suggestions": [
    {
      "title": "Prepare Q4 presentation",
      "priority_score": 85,
      "suggested_deadline": "2025-01-17",
      "category": "Work",
      "reasoning": "Meeting rescheduled, high urgency based on email context"
    }
  ],
  "context_insights": {
    "sentiment": "neutral",
    "keywords": ["meeting", "presentation", "deadline"],
    "urgency_level": 70
  }
}
```

## 🎯 Future Enhancements

- [ ] **Calendar Integration**: Sync with Google Calendar/Outlook
- [ ] **Team Collaboration**: Share tasks and projects
- [ ] **Voice Input**: Voice-to-text for quick task creation
- [ ] **Mobile App**: React Native implementation
- [ ] **Advanced AI**: GPT-4 integration for better analysis
- [ ] **Export/Import**: CSV/JSON data export
- [ ] **Notifications**: Email/SMS reminders

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE.md](LICENSE.md) file for details.

## 🙏 Acknowledgments

- **shadcn/ui** for the beautiful component library
- **Lucide React** for the icon set
- **OpenAI** for AI capabilities inspiration
- **Django REST Framework** for the robust backend architecture

---

**Note**: This is currently a frontend-only implementation with mock data. The Django backend needs to be implemented separately due to WebContainer limitations. All API endpoints and AI integrations are prepared for backend implementation.