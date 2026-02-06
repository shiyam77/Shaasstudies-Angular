import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { QuestionComponent } from './question/question.component';
import { AddQuestionComponent } from './add-question/add-question.component';
import { QuestionModalComponent } from './question-modal/question-modal.component';




@NgModule({
  declarations: [],
  imports: [
    CommonModule,
    RouterModule.forChild([
      {
        path: '',
        component: QuestionComponent,
      },
      {
        path: 'add',
        component: AddQuestionComponent,
      },
      
    ]),
  ]
})
export class QuizzModule { }
