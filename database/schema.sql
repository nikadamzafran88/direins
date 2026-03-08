-- DIREINS DATABASE SCHEMA
-- Run this in PostgreSQL to initialize database

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Tenants (companies/organizations)
CREATE TABLE tenants (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    plan VARCHAR(50) DEFAULT 'trial', -- trial, basic, enterprise
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Users (individual accounts)
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE,
    email VARCHAR(255) UNIQUE NOT NULL,
    name VARCHAR(255),
    role VARCHAR(50) DEFAULT 'member', -- admin, member, viewer
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Projects (retail location analyses)
CREATE TABLE projects (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    
    -- Location
    location_lat DECIMAL(10,8) NOT NULL,
    location_lng DECIMAL(11,8) NOT NULL,
    location_address TEXT,
    
    -- Analysis Type
    industry_type VARCHAR(100), -- fnb, retail, services
    shop_size_sqft INTEGER,
    budget_total DECIMAL(12,2),
    
    -- Results (cached)
    attractiveness_score INTEGER, -- 0-100
    demographics_data JSONB,
    transit_data JSONB,
    competition_data JSONB,
    
    status VARCHAR(50) DEFAULT 'draft', -- draft, analyzing, completed
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Location Scores Cache (for fast retrieval)
CREATE TABLE location_scores (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    lat DECIMAL(10,8) NOT NULL,
    lng DECIMAL(11,8) NOT NULL,
    score INTEGER NOT NULL CHECK (score >= 0 AND score <= 100),
    
    -- Detailed breakdown
    foot_traffic_score INTEGER,
    demographic_score INTEGER,
    competition_score INTEGER,
    accessibility_score INTEGER,
    
    -- Raw data
    census_data JSONB,
    transit_data JSONB,
    weather_correlation JSONB,
    
    calculated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    expires_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP + INTERVAL '30 days',
    
    UNIQUE(lat, lng)
);

-- Kimmy AI Conversations
CREATE TABLE conversations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
    
    message TEXT NOT NULL,
    response TEXT NOT NULL,
    context JSONB, -- Store conversation context
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for performance
CREATE INDEX idx_projects_tenant ON projects(tenant_id);
CREATE INDEX idx_projects_location ON projects(location_lat, location_lng);
CREATE INDEX idx_location_scores_coords ON location_scores(lat, lng);
CREATE INDEX idx_conversations_user ON conversations(user_id);

-- Create first test tenant
INSERT INTO tenants (name, email, plan) 
VALUES ('Test Company', 'test@direins.com', 'trial')
RETURNING id;