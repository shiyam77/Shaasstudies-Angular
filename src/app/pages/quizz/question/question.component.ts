import { ChangeDetectorRef, Component, EventEmitter, OnDestroy, OnInit, Output, ViewChild } from '@angular/core';
import { SharedModule } from "../../../_metronic/shared/shared.module";
import { SwalComponent, SweetAlert2Module } from '@sweetalert2/ngx-sweetalert2';
import { SweetAlertOptions } from 'sweetalert2';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormsModule, NgForm, ReactiveFormsModule } from '@angular/forms';
import { NgbCollapseModule, NgbDropdownModule, NgbModalModule, NgbNavModule, NgbTooltipModule } from '@ng-bootstrap/ng-bootstrap';
import { Observable } from 'rxjs';
import * as _ from 'lodash';
import { QuestionserviceService, quizzModel } from './questionservice.service';
import { Router } from '@angular/router';
import { MatTabsModule } from '@angular/material/tabs';
import { moduleservice } from '../../module/module.service';
import { CrudModule } from 'src/app/modules/crud/crud.module';
import { MatDialog, MatDialogConfig } from '@angular/material/dialog';
import { QuestionModalComponent } from '../question-modal/question-modal.component';
import Swal from 'sweetalert2';


@Component({
    selector: 'app-question',
    standalone: true,
    templateUrl: './question.component.html',
    styleUrl: './question.component.scss',
    imports: [
        CrudModule,
        SharedModule,
        CommonModule,
        MatTabsModule,
        ReactiveFormsModule,
    ]
})
export class QuestionComponent {
  tabdata: Array<any> = []
  isLoading = false;
  tabledata: any
  filteredItems: { [key: string]: any[] } = {};
  constructor(
    private cdr: ChangeDetectorRef,
    private apiService: QuestionserviceService,
    private fb: FormBuilder,
    private Router: Router,
    private categoryAPi: moduleservice,
  ) {
    this.filterData()
  }

  ngOnInit(): void {
    const filteredParams = {};

    this.categoryAPi.get(filteredParams).subscribe(
        response => {
            response.data.forEach(item => {
                this.tabdata.push(item.moduleName);
            });
            this.fetchTableData(filteredParams); 
            this.cdr.detectChanges(); 
        },
        error => {
            console.error("Error fetching tab data:", error);
        }
    );
  }

  fetchTableData(filteredParams: any) {
    this.apiService.get(filteredParams).subscribe(
      resp => {
        this.tabledata = resp;
        this.filterData(); 
        this.cdr.detectChanges();
      },
      error => {
        console.error("Error fetching table data:", error);
      }
    );
  }
  
  filterData() {
    if (!this.tabledata || !this.tabledata.data) return;
    this.tabdata.forEach(tab => {
      this.filteredItems[tab] = this.tabledata.data.filter((item: any) => item?.module?.moduleName === tab);
    });
  }


  ngOnDestroy(): void {
  }

  addQuestion() {
    this.Router.navigate(['/question/add']).then(
      () => console.log('Navigation succeeded'),
      (error) => console.log('Navigation failed: ', error)
    );

  }
  ngAfterViewInit() {
    this.cdr.detectChanges();
}
ViewQuestion(id:number){
  this.Router.navigate(['/question/viewQuestion',id]).then(
    () => console.log('Navigation succeeded'),
    (error) => console.log('Navigation failed: ', error)
  );
}

PostQuestion(id:any){
  this.apiService.postQuiz(id).subscribe(
    () => {
      this.handleUserAction(); 
    },
    error => {
      console.error('Error posting quiz:', error);
    }
  );
}
handleUserAction() {
  Swal.fire({
    icon: 'success',
    title: 'Success!',
    text: 'Quiz posted successfully!'
  });
}
}
