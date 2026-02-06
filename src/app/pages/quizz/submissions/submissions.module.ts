import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { SubmissionsComponent } from './submissions/submissions.component';



@NgModule({
  declarations: [],
  imports: [
    CommonModule,
    RouterModule.forChild([
      {
        path: '',
        component: SubmissionsComponent,
      }
    ]),
  ]
})
export class SubmissionsModule { }
