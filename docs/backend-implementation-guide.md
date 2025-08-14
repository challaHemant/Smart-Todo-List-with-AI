# Backend Implementation Guide

This guide provides detailed instructions for implementing the Django REST Framework backend for the Smart Todo List application.

## 🏗 Backend Architecture

### Project Structure
```
backend/
├── manage.py
├── requirements.txt
├── .env
├── smart_todo/
│   ├── __init__.py
│   ├── settings.py
│   ├── urls.py
│   ├── wsgi.py
│   └── asgi.py
├── apps/
│   ├── tasks/
│   │   ├── __init__.py
│   │   ├── models.py
│   │   ├── views.py
│   │   ├── serializers.py
│   │   ├── urls.py
│   │   └── migrations/
│   ├── context/
│   │   ├── __init__.py
│   │   ├── models.py
│   │   ├── views.py
│   │   ├── serializers.py
│   │   ├── urls.py
│   │   └── ai_analysis.py
│   └── categories/
│       ├── __init__.py
│       ├── models.py
│       ├── views.py
│       ├── serializers.py
│       └── urls.py
├── ai_module/
│   ├── __init__.py
│   ├── task_analyzer.py
│   ├── priority_scorer.py
│   ├── deadline_predictor.py
│   └── base_ai.py
└── utils/
    ├── __init__.py
    └── helpers.py
```

## 📦 Dependencies (requirements.txt)

```txt
Django==4.2.7
djangorestframework==3.14.0
django-cors-headers==4.3.1
psycopg2-binary==2.9.7
python-decouple==3.8
openai==1.3.7
anthropic==0.7.7
google-generativeai==0.3.0
celery==5.3.4
redis==5.0.1
django-filter==23.3
Pillow==10.1.0
```

## ⚙️ Django Settings

### smart_todo/settings.py
```python
import os
from decouple import config

BASE_DIR = Path(__file__).resolve().parent.parent

SECRET_KEY = config('SECRET_KEY', default='your-secret-key-here')
DEBUG = config('DEBUG', default=True, cast=bool)

ALLOWED_HOSTS = ['localhost', '127.0.0.1', '0.0.0.0']

INSTALLED_APPS = [
    'django.contrib.admin',
    'django.contrib.auth',
    'django.contrib.contenttypes',
    'django.contrib.sessions',
    'django.contrib.messages',
    'django.contrib.staticfiles',
    'rest_framework',
    'corsheaders',
    'django_filters',
    'apps.tasks',
    'apps.context',
    'apps.categories',
]

MIDDLEWARE = [
    'corsheaders.middleware.CorsMiddleware',
    'django.middleware.security.SecurityMiddleware',
    'django.contrib.sessions.middleware.SessionMiddleware',
    'django.middleware.common.CommonMiddleware',
    'django.middleware.csrf.CsrfViewMiddleware',
    'django.contrib.auth.middleware.AuthenticationMiddleware',
    'django.contrib.messages.middleware.MessageMiddleware',
    'django.middleware.clickjacking.XFrameOptionsMiddleware',
]

ROOT_URLCONF = 'smart_todo.urls'

DATABASES = {
    'default': {
        'ENGINE': 'django.db.backends.postgresql',
        'NAME': config('DB_NAME', default='smart_todo'),
        'USER': config('DB_USER', default='postgres'),
        'PASSWORD': config('DB_PASSWORD', default='password'),
        'HOST': config('DB_HOST', default='localhost'),
        'PORT': config('DB_PORT', default='5432'),
    }
}

REST_FRAMEWORK = {
    'DEFAULT_PAGINATION_CLASS': 'rest_framework.pagination.PageNumberPagination',
    'PAGE_SIZE': 50,
    'DEFAULT_FILTER_BACKENDS': ['django_filters.rest_framework.DjangoFilterBackend'],
    'DEFAULT_PERMISSION_CLASSES': [
        'rest_framework.permissions.AllowAny',
    ],
}

# CORS Settings
CORS_ALLOWED_ORIGINS = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
]

# AI API Keys
OPENAI_API_KEY = config('OPENAI_API_KEY', default='')
CLAUDE_API_KEY = config('CLAUDE_API_KEY', default='')
GEMINI_API_KEY = config('GEMINI_API_KEY', default='')

# Celery Configuration
CELERY_BROKER_URL = config('REDIS_URL', default='redis://localhost:6379')
CELERY_RESULT_BACKEND = config('REDIS_URL', default='redis://localhost:6379')

LANGUAGE_CODE = 'en-us'
TIME_ZONE = 'UTC'
USE_I18N = True
USE_TZ = True

STATIC_URL = '/static/'
MEDIA_URL = '/media/'
MEDIA_ROOT = os.path.join(BASE_DIR, 'media')

DEFAULT_AUTO_FIELD = 'django.db.models.BigAutoField'
```

## 🗄 Database Models

### apps/categories/models.py
```python
from django.db import models
import uuid

class Category(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=100, unique=True)
    usage_frequency = models.IntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name_plural = "Categories"
        ordering = ['-usage_frequency', 'name']

    def __str__(self):
        return self.name
```

### apps/tasks/models.py
```python
from django.db import models
from apps.categories.models import Category
import uuid

class Task(models.Model):
    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('in_progress', 'In Progress'),
        ('completed', 'Completed'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    title = models.CharField(max_length=200)
    description = models.TextField(blank=True)
    category = models.ForeignKey(Category, on_delete=models.SET_NULL, null=True, blank=True)
    priority_score = models.IntegerField(default=50, help_text="Priority score from 0-100")
    deadline = models.DateField(null=True, blank=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    ai_suggested = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-priority_score', '-created_at']

    def __str__(self):
        return self.title

    def save(self, *args, **kwargs):
        # Update category usage frequency
        if self.category:
            self.category.usage_frequency += 1
            self.category.save()
        super().save(*args, **kwargs)
```

### apps/context/models.py
```python
from django.db import models
import uuid

class ContextEntry(models.Model):
    SOURCE_CHOICES = [
        ('whatsapp', 'WhatsApp'),
        ('email', 'Email'),
        ('notes', 'Personal Notes'),
        ('calendar', 'Calendar'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    content = models.TextField()
    source_type = models.CharField(max_length=20, choices=SOURCE_CHOICES)
    timestamp = models.DateTimeField(auto_now_add=True)
    processed_insights = models.JSONField(default=list, blank=True)
    ai_analysis = models.JSONField(default=dict, blank=True)

    class Meta:
        ordering = ['-timestamp']
        verbose_name_plural = "Context Entries"

    def __str__(self):
        return f"{self.source_type} - {self.timestamp.strftime('%Y-%m-%d %H:%M')}"
```

## 🔗 API Views

### apps/tasks/views.py
```python
from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from django_filters.rest_framework import DjangoFilterBackend
from django.db.models import Q
from .models import Task
from .serializers import TaskSerializer
from ai_module.priority_scorer import PriorityScorer
from ai_module.deadline_predictor import DeadlinePredictor

class TaskViewSet(viewsets.ModelViewSet):
    queryset = Task.objects.all()
    serializer_class = TaskSerializer
    filter_backends = [DjangoFilterBackend]
    filterset_fields = ['status', 'category', 'ai_suggested']

    def get_queryset(self):
        queryset = super().get_queryset()
        
        # Search functionality
        search = self.request.query_params.get('search', None)
        if search:
            queryset = queryset.filter(
                Q(title__icontains=search) | Q(description__icontains=search)
            )
        
        # Priority filter
        priority = self.request.query_params.get('priority', None)
        if priority == 'high':
            queryset = queryset.filter(priority_score__gte=70)
        elif priority == 'medium':
            queryset = queryset.filter(priority_score__gte=40, priority_score__lt=70)
        elif priority == 'low':
            queryset = queryset.filter(priority_score__lt=40)
        
        return queryset

    @action(detail=False, methods=['post'])
    def ai_prioritize(self, request):
        """Get AI-powered task prioritization"""
        tasks = request.data.get('tasks', [])
        context_data = request.data.get('context', [])
        
        scorer = PriorityScorer()
        prioritized_tasks = scorer.rank_tasks(tasks, context_data)
        
        return Response({
            'prioritized_tasks': prioritized_tasks,
            'message': 'Tasks prioritized successfully'
        })

    @action(detail=False, methods=['post'])
    def ai_suggest_deadline(self, request):
        """Get AI-suggested deadline for a task"""
        task_data = request.data.get('task', {})
        workload_data = request.data.get('current_workload', [])
        
        predictor = DeadlinePredictor()
        suggested_deadline = predictor.suggest_deadline(task_data, workload_data)
        
        return Response({
            'suggested_deadline': suggested_deadline,
            'reasoning': predictor.get_reasoning()
        })
```

### apps/context/views.py
```python
from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import ContextEntry
from .serializers import ContextEntrySerializer
from .ai_analysis import ContextAnalyzer
from ai_module.task_analyzer import TaskAnalyzer

class ContextEntryViewSet(viewsets.ModelViewSet):
    queryset = ContextEntry.objects.all()
    serializer_class = ContextEntrySerializer

    def perform_create(self, serializer):
        """Process context entry with AI analysis after creation"""
        instance = serializer.save()
        
        # Trigger AI analysis
        analyzer = ContextAnalyzer()
        analysis_result = analyzer.analyze_entry(instance)
        
        # Update instance with analysis
        instance.ai_analysis = analysis_result
        instance.save()

    @action(detail=False, methods=['post'])
    def analyze_all(self, request):
        """Analyze all context entries and provide task suggestions"""
        entries = self.get_queryset()
        
        analyzer = TaskAnalyzer()
        task_suggestions = analyzer.analyze_context(entries)
        
        return Response({
            'suggested_tasks': task_suggestions,
            'insights': analyzer.get_insights(),
            'total_entries_analyzed': entries.count()
        })
```

## 🤖 AI Module Implementation

### ai_module/base_ai.py
```python
import openai
import anthropic
import google.generativeai as genai
from decouple import config

class BaseAI:
    def __init__(self):
        self.openai_client = None
        self.claude_client = None
        self.gemini_model = None
        
        # Initialize available AI clients
        if config('OPENAI_API_KEY'):
            openai.api_key = config('OPENAI_API_KEY')
            self.openai_client = openai
        
        if config('CLAUDE_API_KEY'):
            self.claude_client = anthropic.Anthropic(
                api_key=config('CLAUDE_API_KEY')
            )
        
        if config('GEMINI_API_KEY'):
            genai.configure(api_key=config('GEMINI_API_KEY'))
            self.gemini_model = genai.GenerativeModel('gemini-pro')

    def get_completion(self, prompt, model_preference='openai'):
        """Get AI completion with fallback to other models"""
        try:
            if model_preference == 'openai' and self.openai_client:
                response = self.openai_client.chat.completions.create(
                    model="gpt-3.5-turbo",
                    messages=[{"role": "user", "content": prompt}],
                    max_tokens=1000,
                    temperature=0.7
                )
                return response.choices[0].message.content
            
            elif model_preference == 'claude' and self.claude_client:
                response = self.claude_client.messages.create(
                    model="claude-3-sonnet-20240229",
                    max_tokens=1000,
                    messages=[{"role": "user", "content": prompt}]
                )
                return response.content[0].text
            
            elif self.gemini_model:
                response = self.gemini_model.generate_content(prompt)
                return response.text
            
        except Exception as e:
            print(f"AI API Error: {e}")
            return None
        
        return "AI service unavailable"
```

### ai_module/task_analyzer.py
```python
import json
from .base_ai import BaseAI

class TaskAnalyzer(BaseAI):
    def __init__(self):
        super().__init__()
        self.insights = []

    def analyze_context(self, context_entries):
        """Analyze context entries and suggest tasks"""
        context_text = self._prepare_context_text(context_entries)
        
        prompt = f"""
        Analyze the following context and suggest actionable tasks:
        
        Context:
        {context_text}
        
        Please provide task suggestions in the following JSON format:
        {{
            "suggested_tasks": [
                {{
                    "title": "Task title",
                    "description": "Task description",
                    "priority_score": 85,
                    "suggested_deadline": "2025-01-20",
                    "category": "Work",
                    "reasoning": "Why this task is important"
                }}
            ],
            "insights": [
                "Key insight 1",
                "Key insight 2"
            ]
        }}
        """
        
        response = self.get_completion(prompt)
        
        try:
            return json.loads(response)
        except json.JSONDecodeError:
            return {"suggested_tasks": [], "insights": ["Analysis failed"]}

    def extract_keywords(self, text):
        """Extract relevant keywords from text"""
        prompt = f"""
        Extract the most important keywords from this text:
        
        Text: {text}
        
        Return only a comma-separated list of keywords, no other text.
        """
        
        response = self.get_completion(prompt)
        keywords = [kw.strip() for kw in response.split(',') if kw.strip()]
        return keywords[:10]  # Limit to 10 keywords

    def _prepare_context_text(self, entries):
        """Prepare context entries for AI analysis"""
        context_parts = []
        for entry in entries:
            context_parts.append(
                f"[{entry.source_type.upper()}] {entry.timestamp}: {entry.content}"
            )
        return "\n".join(context_parts)

    def get_insights(self):
        """Return generated insights"""
        return self.insights
```

### ai_module/priority_scorer.py
```python
import json
from .base_ai import BaseAI

class PriorityScorer(BaseAI):
    def __init__(self):
        super().__init__()

    def score_task(self, task_data, context_data=None):
        """Calculate priority score for a single task"""
        context_text = ""
        if context_data:
            context_text = f"\nContext: {json.dumps(context_data)}"

        prompt = f"""
        Score the priority of this task from 0-100 based on urgency and importance:
        
        Task: {task_data.get('title', '')}
        Description: {task_data.get('description', '')}
        Category: {task_data.get('category', '')}
        Current deadline: {task_data.get('deadline', 'None')}
        {context_text}
        
        Consider:
        - Urgency (time-sensitive)
        - Importance (impact if not completed)
        - Dependencies on other tasks
        - Context clues from communications
        
        Return only a number between 0-100.
        """
        
        response = self.get_completion(prompt)
        
        try:
            score = int(response.strip())
            return max(0, min(100, score))  # Ensure score is within bounds
        except ValueError:
            return 50  # Default score if AI fails

    def rank_tasks(self, tasks, context_data=None):
        """Rank multiple tasks by priority"""
        scored_tasks = []
        
        for task in tasks:
            score = self.score_task(task, context_data)
            task['priority_score'] = score
            scored_tasks.append(task)
        
        # Sort by priority score descending
        return sorted(scored_tasks, key=lambda x: x['priority_score'], reverse=True)
```

### ai_module/deadline_predictor.py
```python
import json
from datetime import datetime, timedelta
from .base_ai import BaseAI

class DeadlinePredictor(BaseAI):
    def __init__(self):
        super().__init__()
        self.reasoning = ""

    def suggest_deadline(self, task_data, workload_data=None):
        """Suggest a realistic deadline for a task"""
        workload_text = ""
        if workload_data:
            workload_text = f"\nCurrent workload: {len(workload_data)} tasks"

        prompt = f"""
        Suggest a realistic deadline for this task:
        
        Task: {task_data.get('title', '')}
        Description: {task_data.get('description', '')}
        Category: {task_data.get('category', '')}
        Priority: {task_data.get('priority_score', 50)}
        {workload_text}
        
        Consider:
        - Task complexity and estimated time
        - Current workload
        - Priority level
        - Category-specific timing patterns
        
        Today's date: {datetime.now().strftime('%Y-%m-%d')}
        
        Return your response in this JSON format:
        {{
            "suggested_deadline": "YYYY-MM-DD",
            "reasoning": "Brief explanation of why this deadline makes sense"
        }}
        """
        
        response = self.get_completion(prompt)
        
        try:
            result = json.loads(response)
            self.reasoning = result.get('reasoning', 'AI analysis completed')
            return result.get('suggested_deadline')
        except json.JSONDecodeError:
            # Fallback: suggest 7 days from now
            fallback_date = (datetime.now() + timedelta(days=7)).strftime('%Y-%m-%d')
            self.reasoning = "Default suggestion due to analysis error"
            return fallback_date

    def get_reasoning(self):
        """Get the reasoning behind the last deadline suggestion"""
        return self.reasoning
```

## 🚀 Deployment Instructions

### 1. Environment Setup
```bash
# Create virtual environment
python -m venv venv
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt
```

### 2. Database Setup
```bash
# Create PostgreSQL database
createdb smart_todo

# Run migrations
python manage.py makemigrations
python manage.py migrate

# Create superuser
python manage.py createsuperuser
```

### 3. Environment Variables
Create `.env` file:
```env
SECRET_KEY=your-very-secure-secret-key
DEBUG=True
DB_NAME=smart_todo
DB_USER=postgres
DB_PASSWORD=your-password
DB_HOST=localhost
DB_PORT=5432
OPENAI_API_KEY=your-openai-key
CLAUDE_API_KEY=your-claude-key
GEMINI_API_KEY=your-gemini-key
REDIS_URL=redis://localhost:6379
```

### 4. Run Development Server
```bash
python manage.py runserver
```

### 5. API Testing
Test endpoints at:
- `http://localhost:8000/api/tasks/`
- `http://localhost:8000/api/context/`
- `http://localhost:8000/api/categories/`

## 📊 API Documentation

### Task Endpoints
- `GET /api/tasks/` - List all tasks
- `POST /api/tasks/` - Create task
- `GET /api/tasks/{id}/` - Get specific task
- `PUT /api/tasks/{id}/` - Update task
- `DELETE /api/tasks/{id}/` - Delete task
- `POST /api/tasks/ai_prioritize/` - AI prioritization
- `POST /api/tasks/ai_suggest_deadline/` - AI deadline suggestion

### Context Endpoints
- `GET /api/context/` - List context entries
- `POST /api/context/` - Add context entry
- `POST /api/context/analyze_all/` - Analyze all context

### Frontend Integration
Update Next.js API calls to point to Django backend:
```typescript
const API_BASE_URL = 'http://localhost:8000/api';

// Example API call
const response = await fetch(`${API_BASE_URL}/tasks/`, {
  method: 'GET',
  headers: {
    'Content-Type': 'application/json',
  },
});
```

This guide provides a complete foundation for implementing the Django backend. The AI integration can be enhanced based on your specific AI service preferences and requirements.