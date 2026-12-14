# Backend Schema & Database Architecture
## Learnescape - AI-Native Gamified EdTech SaaS
**Target Domain:** learnescape.com  
**Developed by:** Sandipta Karmakar Barno  
**Track:** LearnSphere AI (AI Teacher), International AI Builders Congress 2026  

---

## 1. Database Overview & Technology Stack
- **Database Engine:** PostgreSQL 16 managed via Supabase.
- **Extensions:**
  - `uuid-ossp` for primary key generation.
  - `pgcrypto` for cryptographic functions.
  - `vector` (PGVector) for 768-dimensional and 1536-dimensional semantic textbook embeddings.
- **Access Model:** Row-Level Security (RLS) enforced across all public and authenticated client queries. Service Role keys restricted strictly to Edge Functions.

---

## 2. Relational Schema & Tables

### 2.1 `profiles`
Stores extended user profile information for both students and teachers:
```sql
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role VARCHAR(20) NOT NULL CHECK (role IN ('student', 'teacher', 'admin')),
  username VARCHAR(30) UNIQUE NOT NULL,
  full_name VARCHAR(100) NOT NULL,
  institution VARCHAR(150),
  academic_level VARCHAR(50) DEFAULT 'Class 10', -- e.g. 'Class 1' to 'Class 12', 'Others'
  curriculum_type VARCHAR(30) DEFAULT 'NCTB Bangla', -- 'NCTB Bangla', 'English Version', 'Cambridge / Edexcel'
  rank_tier VARCHAR(30) DEFAULT 'Bronze Explorer', -- Bronze Explorer, Silver Scholar, Gold Tactician, Platinum Master, Grandmaster
  streak_days INT DEFAULT 0,
  xp_points INT DEFAULT 0,
  avatar_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

### 2.2 `curriculum_classes`, `subjects`, `chapters`, `topics`
Pre-populated official Bangladesh NCTB Class 1 to 12 syllabus:
```sql
CREATE TABLE public.curriculum_classes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  class_number INT NOT NULL UNIQUE, -- 1 through 12
  display_name VARCHAR(50) NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE public.subjects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  class_id UUID REFERENCES public.curriculum_classes(id) ON DELETE CASCADE,
  code VARCHAR(20) NOT NULL,
  name_en VARCHAR(100) NOT NULL,
  name_bn VARCHAR(100) NOT NULL,
  icon_name VARCHAR(50) DEFAULT 'BookOpen',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE public.chapters (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  subject_id UUID REFERENCES public.subjects(id) ON DELETE CASCADE,
  chapter_number INT NOT NULL,
  title_en VARCHAR(150) NOT NULL,
  title_bn VARCHAR(150) NOT NULL,
  summary_en TEXT,
  summary_bn TEXT,
  reference_pdf_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE public.topics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  chapter_id UUID REFERENCES public.chapters(id) ON DELETE CASCADE,
  topic_number INT NOT NULL,
  name_en VARCHAR(150) NOT NULL,
  name_bn VARCHAR(150) NOT NULL,
  key_formulas TEXT[],
  core_concepts TEXT[],
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

### 2.3 `escape_rooms` & `escape_chambers`
Definition of active or generated escape challenges:
```sql
CREATE TABLE public.escape_rooms (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  creator_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  source_type VARCHAR(30) NOT NULL CHECK (source_type IN ('curriculum', 'custom_upload')),
  chapter_id UUID REFERENCES public.chapters(id) ON DELETE SET NULL,
  title_en VARCHAR(150) NOT NULL,
  title_bn VARCHAR(150) NOT NULL,
  theme_slug VARCHAR(50) NOT NULL, -- e.g. 'chemistry_lab', 'bengal_archive', 'orbital_station'
  total_time_seconds INT DEFAULT 1200,
  is_published BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE public.escape_chambers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  escape_room_id UUID REFERENCES public.escape_rooms(id) ON DELETE CASCADE,
  chamber_index INT NOT NULL CHECK (chamber_index BETWEEN 1 AND 4),
  chamber_type VARCHAR(50) NOT NULL, -- 'recall', 'puzzle', 'applied_crisis', 'khata_proof'
  title_en VARCHAR(150) NOT NULL,
  title_bn VARCHAR(150) NOT NULL,
  scenario_prompt_en TEXT NOT NULL,
  scenario_prompt_bn TEXT NOT NULL,
  challenge_data JSONB NOT NULL,
  validation_criteria JSONB NOT NULL,
  time_limit_seconds INT DEFAULT 300,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

### 2.4 `escape_sessions` & `chamber_submissions`
Tracking learner attempts and handwritten submissions:
```sql
CREATE TABLE public.escape_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  escape_room_id UUID REFERENCES public.escape_rooms(id) ON DELETE CASCADE,
  mode VARCHAR(20) DEFAULT 'solo' CHECK (mode IN ('solo', '1v1_race', 'coop')),
  status VARCHAR(20) DEFAULT 'in_progress' CHECK (status IN ('in_progress', 'escaped', 'timed_out', 'abandoned')),
  time_elapsed_seconds INT DEFAULT 0,
  total_xp_awarded INT DEFAULT 0,
  started_at TIMESTAMPTZ DEFAULT NOW(),
  completed_at TIMESTAMPTZ
);

CREATE TABLE public.chamber_submissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id UUID REFERENCES public.escape_sessions(id) ON DELETE CASCADE,
  chamber_index INT NOT NULL,
  input_payload JSONB,
  khata_image_url TEXT,
  ai_grading_result JSONB,
  is_correct BOOLEAN NOT NULL,
  time_taken_seconds INT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

### 2.5 `classrooms` & `classroom_members`
Teacher batch management and homework assignments:
```sql
CREATE TABLE public.classrooms (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  teacher_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  name VARCHAR(100) NOT NULL,
  class_number INT NOT NULL,
  join_code VARCHAR(10) UNIQUE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE public.classroom_assignments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  classroom_id UUID REFERENCES public.classrooms(id) ON DELETE CASCADE,
  escape_room_id UUID REFERENCES public.escape_rooms(id) ON DELETE CASCADE,
  title VARCHAR(150) NOT NULL,
  due_date TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE public.classroom_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  classroom_id UUID REFERENCES public.classrooms(id) ON DELETE CASCADE,
  student_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  joined_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(classroom_id, student_id)
);
```

---

## 3. Row-Level Security (RLS) Policies
- `profiles`: Publicly readable for usernames, ranks, and badges; writable only by profile owner (`auth.uid() = id`).
- `curriculum_*`: Publicly readable by all authenticated and anonymous sessions; writable only by Super Admin (`auth.jwt() ->> 'email' = 'contactsandipta@gmail.com'`).
- `escape_sessions`: Read and write permitted only for the owner `user_id`. Teachers can read sessions of students enrolled in their assigned classrooms.
- `chamber_submissions`: Secure image storage references; accessible only by session owner and batch teacher.
