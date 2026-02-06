import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { QuestionComponent } from './question.component';
import { AddQuestionComponent } from '../add-question/add-question.component';
import { MatTabsModule } from '@angular/material/tabs';
import { QuestionModalComponent } from '../question-modal/question-modal.component';



@NgModule({
  declarations: [],
  imports: [
    CommonModule,
    MatTabsModule,
    RouterModule.forChild([
      {
        path: '',
        component: QuestionComponent,
      },{
        path: 'add',
        component: AddQuestionComponent,
      },{
        path: 'viewQuestion/:id',
        component: QuestionModalComponent,
      }
    ]),
  ]
})
export class QuestionModule { }
