import { ChangeDetectorRef, Component, TemplateRef, ViewChild } from '@angular/core';
import { QuestionserviceService } from '../../question/questionservice.service';
import { FormBuilder } from '@angular/forms';
import { NavigationStart, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { HttpClientModule } from '@angular/common/http';
import { MatDialog } from '@angular/material/dialog';
import { Subject, filter, takeUntil } from 'rxjs';
import { ExamserviceService } from '../examservice.service';
@Component({
  selector: 'app-exam',
  standalone: true,
  imports: [
    CommonModule,
    HttpClientModule
  ],
  templateUrl: './exam.component.html',
  styleUrl: './exam.component.scss'
})
export class ExamComponent {
  modalAnswer: any
  dialogRef: any
  quiz: any
  isOptionSelected: boolean = false;
  questions: any[] = [];
  selectedAnswers: any[] = [];
  currentQuestionIndex: number = 0;
  selectedOptionIndex: number | null = null;
  showCorrectAnswers: boolean = false;
  submitted: boolean = false;
  nodata: any;
  optionsdata: any[] = [];
  options: any
  correctAnswers: number[];
  findindex: any
  quizzid: any
  answersSubmitted: boolean = false;
  updatedAt: any
  private ngUnsubscribe = new Subject();
  isQuizCompleted: any
  getUpdate: boolean = false
  currentuser: boolean = false
  @ViewChild('modalTemplate') modalTemplate: TemplateRef<any>;
  constructor(
    private cdr: ChangeDetectorRef,
    private apiService: QuestionserviceService,
    private fb: FormBuilder,
    private Router: Router,
    private dialog: MatDialog,
    private quizService: ExamserviceService
  ) {
    this.Router.events.pipe(
      filter(event => event instanceof NavigationStart),
      takeUntil(this.ngUnsubscribe)
    ).subscribe(() => {
      // Close the dialog when navigation starts
      this.dialog.closeAll();
    });
  }

  ngOnInit(): void {
    this.getdata();
  }

  // getdata() {
  //   const currentDate = new Date().toISOString().slice(0, 10);
  //   this.apiService.getTodayQuizz({ date: currentDate }).subscribe(resp => {
  //     if (resp && resp.data && resp.data.length > 0) {
  //       console.log("Quiz Data:", resp.data[0]);
  //       this.quiz = resp.data[0];
  //       console.log("this.quiz", this.quiz);
  //       this.questions = this.quiz.questions;
  //       this.quizzid = this.quiz._id
  //       this.nodata = "data"
  //       console.log("this.nodata", this.nodata)
  //     } else {
  //       console.log("No quiz data available.");
  //       this.nodata = "No quiz data available."
  //     }
  //   })
  // }
  getdata() {

    this.apiService.getTodayQuizz().subscribe(resp => {
      const update = localStorage.getItem('updatedAt')
      const currentuserid = localStorage.getItem('updateUser')
      const userId = localStorage.getItem('user_id');
      this.updatedAt = resp.data[0].updatedAt
      this.getUpdate = update === this.updatedAt
      this.currentuser = currentuserid === userId
      if (this.currentuser === false) {
        this.getUpdate = false
        if (resp && resp.data && resp.data.length > 0) {
          if (this.getUpdate === false) {
            this.quiz = resp.data[0].quizId;
            this.questions = this.quiz.questions;
            this.quizzid = this.quiz._id
            this.nodata = "data"
          }
        } else {
          this.nodata = "No quiz data available."
        }
      }


    })
  }
  getCurrentQuestion(): any {
    return this.questions[this.currentQuestionIndex];
  }

  goToNextQuestion(): void {
    if (this.currentQuestionIndex < this.questions.length - 1) {
      if (this.isOptionSelected) {
        this.isOptionSelected = false;
        this.currentQuestionIndex++;
        this.selectedOptionIndex = null;
      }

    }
  }

  goToPreviousQuestion(): void {
    if (this.currentQuestionIndex > 0) {
      this.currentQuestionIndex--;
      this.selectedOptionIndex = null;
    }
  }

  isNextButton(index: number): boolean {
    return index === this.currentQuestionIndex + 1;
  }

  // Function to determine if a button should have orange background
  isCurrentButton(index: number): boolean {
    return index === this.currentQuestionIndex;
  }

  selectAnswer(option: string, index: number): void {
    this.isOptionSelected = true;
    console.log("index", index)
    this.selectedOptionIndex = index;
    this.selectedAnswers[this.currentQuestionIndex] = option;
  }

  // postAnswers(): void {
  //   this.answersSubmitted = true; 
  //   this.submitted = true;
  //   // const answers = this.questions.map((question, index) => ({
  //   //   question: question.content,
  //   //   selectedOption: this.selectedAnswers[index] || null,
  //   //   index: this.selectedAnswers ,
  //   //   correctanswers: question.correctAnswer,
  //   //   optionsdata: question.options.map((answer: any, index: any) => ({
  //   //     options: answer,
  //   //     index:index
  //   //   }))
  //   // }));
  //   // this.modalAnswer = answers
  //   // console.log("answers==>", answers)
  //   const answers = this.questions.map((question, index) => {
  //     const selectedOption = this.selectedAnswers[index] || null;
  //     const selectedOptionIndex = selectedOption !== null ? question.options.findIndex((option: any) => option === selectedOption) : -1;

  //     return {
  //       qustionID: question._id,
  //       question: question.content,
  //       selectedOption: selectedOption,
  //       index: selectedOptionIndex,
  //       correctanswers: question.correctAnswer,
  //       optionsdata: question.options.map((option: any, optionIndex: any) => ({
  //         options: option,
  //         index: optionIndex
  //       }))
  //     };
  //   });
  //   this.modalAnswer = answers;
  //   console.log("answers==>", answers)
  //   const userId = localStorage.getItem('user_id');
  //   const submission = {
  //     user: userId,
  //     answer: this.modalAnswer.map((modalAns: any) => ({
  //       question: modalAns.qustionID,
  //       selectedOption: modalAns.index
  //     }))
  //   }

  //   this.quizService.create(submission, this.quizzid).subscribe({
  //     next: response => {
  //       console.log('Quiz submitted successfully:', response);
  //       // Handle success response
  //     },
  //     error: err => {
  //       console.error('Failed to submit quiz:', err);
  //       // Handle error response
  //     }
  //   });

  // }


  postAnswers(): void {
    this.answersSubmitted = true;
    this.submitted = true;
    const answers = this.questions.map((question, index) => {
      const selectedOption = this.selectedAnswers[index] || null;
      const selectedOptionIndex = selectedOption !== null ? question.options.findIndex((option: any) => option === selectedOption) : -1;

      return {
        qustionID: question._id,
        question: question.content,
        selectedOption: selectedOption,
        index: selectedOptionIndex,
        correctanswers: question.correctAnswer,
        optionsdata: question.options.map((option: any, optionIndex: any) => ({
          options: option,
          index: optionIndex
        }))
      };
    });
    this.modalAnswer = answers;
    const userId = localStorage.getItem('user_id');
    const submission = {
      user: userId,
      answer: this.modalAnswer.map((modalAns: any) => ({
        question: modalAns.qustionID,
        selectedOption: modalAns.index
      }))
    }

    this.quizService.create(submission, this.quizzid).subscribe({
      next: response => {
        console.log('Quiz submitted successfully:', response);
        this.ngOnChanges()

      },
      error: err => {
        console.error('Failed to submit quiz:', err);
        // Handle error response
      }
    });

  }



  isSelectedOption(index: number): boolean {
    return this.selectedOptionIndex === index;
  }

  isLastQuestion(): boolean {
    return this.currentQuestionIndex === this.questions.length - 1;
  }


  restartQuiz(): void {
    this.Router.navigate(['/quiz']); // Redirect to quiz page
  }
  isCorrectAnswer(index: number): boolean {
    return this.selectedOptionIndex === this.getCurrentQuestion().questions;
  }




  ngOnDestroy(): void {
    // Unsubscribe from router events to prevent memory leaks
    this.ngUnsubscribe.complete();
  }

  ngOnChanges() {
    const userId = localStorage.getItem('user_id');
    localStorage.setItem('quizCompleted', 'true');
    localStorage.setItem('updatedAt', this.updatedAt)
    if (userId !== null) {
      localStorage.setItem('updateUser', userId);
    } else {
      console.warn("userId not found in localStorage");
    }
    this.openModal().then(() => { // Call openModal and reload after it resolves
      window.location.reload();
    });
  }


  openModal():Promise<void> {
    this.showCorrectAnswers = true;
    this.dialogRef = this.dialog.open(this.modalTemplate, {
      width: '1000px',
      data: this.modalAnswer
    }

    );
    return this.dialogRef.afterClosed().toPromise();
  }

  closeModal(): void {
    this.dialogRef.close();
  }
}
