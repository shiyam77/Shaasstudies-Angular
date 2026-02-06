import { Component, Renderer2, TemplateRef } from '@angular/core';
import { CrudModule } from "../../../../modules/crud/crud.module";
import { ChangeDetectorRef, EventEmitter, OnDestroy, OnInit, Output, ViewChild } from '@angular/core';
import { SwalComponent, SweetAlert2Module } from '@sweetalert2/ngx-sweetalert2';
import { SweetAlertOptions } from 'sweetalert2';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormsModule, NgForm, ReactiveFormsModule } from '@angular/forms';
import { NgbCollapseModule, NgbDropdownModule, NgbModalModule, NgbNavModule, NgbTooltipModule } from '@ng-bootstrap/ng-bootstrap';
import { Observable } from 'rxjs';
import * as _ from 'lodash';
import { Router } from '@angular/router';
import { SharedModule } from 'src/app/_metronic/shared/shared.module';
import { QuestionserviceService } from '../../question/questionservice.service';
import moment from 'moment';
import { MatDialog } from '@angular/material/dialog';

@Component({
  selector: 'app-submissions',
  standalone: true,
  templateUrl: './submissions.component.html',
  styleUrl: './submissions.component.scss',
  imports: [
    CrudModule,
    SharedModule,
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    NgbCollapseModule,
    NgbDropdownModule,
    NgbNavModule,
    NgbTooltipModule,
    SweetAlert2Module,
    NgbModalModule]
})
export class SubmissionsComponent {
  dialogRef: any
  private clickListener: () => void;
  reloadEvent: EventEmitter<boolean> = new EventEmitter();
  isCollapsed1 = false;
  @ViewChild('noticeSwal')
  noticeSwal!: SwalComponent;
  modalAnswer: any
  swalOptions: SweetAlertOptions = {};
  datatableConfig: DataTables.Settings = {};
  isLoading = false;
  @Output() pageChange: EventEmitter<number> = new EventEmitter<number>();
  pageSize: number = 10;
  currentPage = 0;
  submissiondata : any
  @ViewChild('modalTemplate') modalTemplate: TemplateRef<any>;
  delete(_id: any) {
    this.apiService.delete(_id).subscribe(() => {
      this.reloadEvent.emit(true);
    });
  }
  constructor(
    private cdr: ChangeDetectorRef,
    private apiService: QuestionserviceService,
    private fb: FormBuilder,
    private Router: Router,
    private renderer: Renderer2,
    private dialog: MatDialog,
  ) { }


  ngOnInit(): void {
    this.getdata(this.currentPage);
  }

  getAjaxFunction(): any {
    return (dataTablesParameters: any, callback: any) => {
      const modifiedParams = {
        page: dataTablesParameters.start / dataTablesParameters.length + 1,
        size: dataTablesParameters.length,
      };
      const filteredParams = _.pickBy(modifiedParams, (value: any) => value !== undefined);
      this.apiService.getsubmissionsdata(filteredParams).subscribe(
        resp => {
          this.submissiondata = resp.data
          this.cdr.detectChanges();
          this.pageChange.emit(this.currentPage);
          callback({
            draw: dataTablesParameters.draw,
            recordsTotal: resp.total,
            recordsFiltered: resp.total,
            data: resp.data,
          });
        },
        error => {
          console.error("Error fetching data:", error);
        }
      );
    };
  }


  getdata(newPage: number) {
    const ajaxFunction = this.getAjaxFunction();
    this.datatableConfig = {
      serverSide: true,
      ajax: ajaxFunction,
      columns: [
        {
          title: 'Date',
          data: 'submittedAt',
          render: (data: any, type: any, full: any) => {
            const formattedDate = moment(data).format('YYYY-MM-DD');
            return `<a href="javascript:;" data-action="view" sclass="text-gray-800 text-hover-primary mb-1">${formattedDate}</a>`;
          }
        },
        {
          title: 'user',
          data: 'user',
          render: (data: any, type: any, full: any) => `<a href="javascript:;" data-action="view" data-id="${full.id}" class="text-gray-800 text-hover-primary mb-1">${data.username}</a>`
        },
        {
          title: 'Title',
          data: 'quiz',
          render: (data: any, type: any, full: any) => `<a href="javascript:;" data-action="view" data-id="${full.id}" class="text-gray-800 text-hover-primary mb-1">${data?.title}</a>`
        },
        {
          title: 'answers',
          data: 'answers',
          render: (data: any, type: any, full: any) => {
            const editButton = `
            <button class="btn btn-icon btn-active-light-primary w-30px h-30px me-3" data-action="download" data-id="${full._id}">
            <i style="font-size:2rem" class="fa-solid fa-comment-dots"></i>
            </button>`;
            return editButton
          }
        }
      ]
    }
  }
  ngAfterViewInit(): void {
    this.clickListener = this.renderer.listen(document, 'click', (event) => {
      const closestBtn = event.target.closest('.btn');
      if (closestBtn) {
        const { action, id } = closestBtn.dataset;
        switch (action) {
          case 'download':
            this.showAnswer(id);
            break;
        }
      }
    });
  }

  showAnswer(answers: any) {


const filteredSubmission =  this.submissiondata.find((submission:any) => submission._id === answers);

if (filteredSubmission) {
  // Extract the answer data from the filtered submission
  const answerData = filteredSubmission.answers.map((answer:any) => (
    
    console.log("answer===>",answer),{

    question: answer.question.content,
    optionsdata:answer.question.options,
    answer:answer.question.answer,
    selectedOption: answer.selectedOption,
    correctAnswer: answer.question.correctAnswer,
    marks: answer.question.marks,
  })
);

  console.log("Answer data for submission:", answers);
  console.log(answerData);
   this.modalAnswer = answerData



   this.dialogRef = this.dialog.open(this.modalTemplate, {
      width: '1000px',
      data: this.modalAnswer
    }

    );
    this.dialogRef.afterClosed().subscribe(() => {
      console.log('The dialog was closed');
      // Handle any actions after the modal is closed, if needed
    });
} else {
  console.log("No submission found with ID:", answers);
}

  }

  openModal(): void {

   
  }

  closeModal(): void {
    this.dialogRef.close();
  }

}
