import { Routes } from '@angular/router';

import { AdminAnalyticsComponent } from './admin/admin-analytics.component';
import { AdminDashboardComponent } from './admin/admin-dashboard.component';
import { CollegeManagementComponent } from './admin/college-management.component';
import { StudentManagementComponent } from './admin/student-management.component';
import { LoginComponent } from './auth/login/login.component';
import { RegisterComponent } from './auth/register/register.component';
import { CollegeDetailComponent } from './colleges/college-detail.component';
import { CollegeListComponent } from './colleges/college-list.component';
import { RecommendationsComponent } from './colleges/recommendations.component';
import { SavedCollegesComponent } from './colleges/saved-colleges.component';
import { CollegeComparisonComponent } from './comparison/college-comparison.component';
import { adminGuard, authGuard, guestGuard } from './core/guards/auth.guard';
import { StudentDashboardComponent } from './dashboard/student-dashboard.component';
import { PredictionHistoryComponent } from './history/prediction-history.component';
import { PredictFormComponent } from './prediction/predict-form.component';
import { PredictionResultsComponent } from './prediction/prediction-results.component';
import { AcademicProfileComponent } from './profile/academic-profile.component';
import { AboutComponent } from './public/about/about.component';
import { FeaturesComponent } from './public/features/features.component';
import { LandingComponent } from './public/landing/landing.component';
import { StudentSettingsComponent } from './student/student-settings.component';

export const routes: Routes = [
  // Public pages
  { path: '', component: LandingComponent },
  { path: 'about', component: AboutComponent },
  { path: 'features', component: FeaturesComponent },
  { path: 'login', component: LoginComponent, canActivate: [guestGuard] },
  { path: 'register', component: RegisterComponent, canActivate: [guestGuard] },

  // Student pages
  { path: 'dashboard', component: StudentDashboardComponent, canActivate: [authGuard] },
  { path: 'profile', component: AcademicProfileComponent, canActivate: [authGuard] },
  { path: 'predict', component: PredictFormComponent, canActivate: [authGuard] },
  { path: 'predict/results/:id', component: PredictionResultsComponent, canActivate: [authGuard] },
  { path: 'recommendations', component: RecommendationsComponent, canActivate: [authGuard] },
  { path: 'colleges', component: CollegeListComponent, canActivate: [authGuard] },
  { path: 'colleges/:id', component: CollegeDetailComponent, canActivate: [authGuard] },
  { path: 'compare', component: CollegeComparisonComponent, canActivate: [authGuard] },
  { path: 'saved-colleges', component: SavedCollegesComponent, canActivate: [authGuard] },
  { path: 'history', component: PredictionHistoryComponent, canActivate: [authGuard] },
  { path: 'settings', component: StudentSettingsComponent, canActivate: [authGuard] },

  // Administrator pages
  { path: 'admin', component: AdminDashboardComponent, canActivate: [adminGuard] },
  { path: 'admin/students', component: StudentManagementComponent, canActivate: [adminGuard] },
  { path: 'admin/colleges', component: CollegeManagementComponent, canActivate: [adminGuard] },
  { path: 'admin/analytics', component: AdminAnalyticsComponent, canActivate: [adminGuard] },

  { path: '**', redirectTo: '' },
];
