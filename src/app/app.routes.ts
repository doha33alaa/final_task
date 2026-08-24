import { Routes } from '@angular/router';
import { Rewards } from './rewards/rewards';
import { EditRequest } from './request-edit/request-edit';
export const routes: Routes = [
  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full'
  },

  {
    path: 'login',
    loadComponent: () =>
      import('./pages/login/login').then(m => m.Login)
  },

  {
    path: 'register',
    loadComponent: () =>
      import('./pages/register/register').then(m => m.Register)
  },

  {
    path: 'dashboard',
    loadComponent: () =>
      import('./pages/dashboard/dashboard').then(m => m.Dashboard)
  } ,
  {
  path: 'create-request',
  loadComponent: () =>
    import('./pages/create-request/create-request')
      .then(m => m.CreateRequest)
},
  {
    path: 'profile',
    loadComponent: () =>
      import('./pages/profile/profile').then(m => m.Profile)
  },
  {
  path: 'requests',
  loadComponent: () =>
    import('./pages/requests/requests').then(m => m.Requests)
},
{
  path: 'request-details/:id',
  loadComponent: () =>
    import('./pages/request-details/request-details').then(m => m.RequestDetails)
},
{
  path: 'collector',
  loadComponent: () =>
    import('./pages/collector/collector')
      .then(m => m.Collector)
},
{
  path: 'notifications',
  loadComponent: () =>
    import('./pages/notifications/notifications')
      .then(m => m.Notifications)
},
  {
    path: 'rewards',
    component: Rewards
  },
 {
  path: 'my-points',
  loadComponent: () =>
    import('./pages/my-points/my-points')
      .then(m => m.MyPoints)
},{
  path: 'faq',
  loadComponent: () =>
    import('./pages/faq/faq').then(m => m.Faq)
},
{
  path: 'contact-us',
  loadComponent: () =>
    import('./pages/contact-us/contact-us')
      .then(m => m.ContactUs)
},
{
  path: 'recycling-centers',
  loadComponent: () =>
    import('./pages/recycling-centers/recycling-centers')
      .then(m => m.RecyclingCenters)
},
{
  path: 'requests/edit/:id',
  component: EditRequest
},
{
  path: 'admin',
  loadComponent: () =>
    import('./pages/admin/admin')
      .then(m => m.Admin)
},
];