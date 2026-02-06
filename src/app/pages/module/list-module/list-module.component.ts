import { Component } from '@angular/core';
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
import { CrudModule } from 'src/app/modules/crud/crud.module';
import { modulesModel, moduleservice } from '../module.service';

@Component({
    selector: 'app-list-module',
    standalone: true,
    templateUrl: './list-module.component.html',
    styleUrl: './list-module.component.scss',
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
export class ListModuleComponent {
  reloadEvent: EventEmitter<boolean> = new EventEmitter();
  isCollapsed1 = false;
  @ViewChild('noticeSwal')
  noticeSwal!: SwalComponent;
  swalOptions: SweetAlertOptions = {};
  datatableConfig: DataTables.Settings = {};
  isLoading = false;
  @Output() pageChange: EventEmitter<number> = new EventEmitter<number>();
  pageSize: number = 10;
  currentPage = 0;
  moduledata: Observable<modulesModel>;
  modulemodel: modulesModel = {
    _id: 0,
    moduleName: '',
  };

  constructor(
    private cdr: ChangeDetectorRef,
    private apiService:moduleservice,
    private fb: FormBuilder,
    private Router: Router,
  ) { }


  delete(_id: any) {
    console.log("id",_id)
    this.apiService.delete(_id).subscribe(() => {
      this.reloadEvent.emit(true);
    });
  }

  create(){
    this.modulemodel = {
      _id: 0,
      moduleName: '',
    };
  }

  ngOnInit(): void {
    this.getdata(this.currentPage);

  }
  
  getAjaxFunction(): any {
    return (dataTablesParameters: any, callback: any) => {
      const modifiedParams = {
        page: dataTablesParameters.start / dataTablesParameters.length,
        size: dataTablesParameters.length,
      };
      const filteredParams = _.pickBy(modifiedParams, (value: any) => value !== undefined);
      console.log("filteredParams", filteredParams)
      this.apiService.get(filteredParams).subscribe(
        resp => {
          console.log("total",resp)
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
          title: 'moduleName',
          data: 'moduleName',
          render: (data: any, type: any, full: any) => `<a href="javascript:;" data-action="view" data-id="${full.id}" class="text-gray-800 text-hover-primary mb-1">${data}</a>`
        },
      ]
    }
  }

  edit(_id: number) {
    console.log("edit_id",_id)
    this.moduledata = this.apiService.getbyid(_id);
    this.moduledata.subscribe((user: any) => {
      console.log(" user?.data?.visit?.visitDate", user?.data?.visit?.visitDate)
      this.modulemodel._id = user.data._id;
      this.modulemodel.moduleName = user.data.moduleName;
    });
  }

  onSubmit(event: Event, myForm: NgForm) {
    console.log(this.modulemodel)
    event.preventDefault(); // Prevent default form submission
    if (myForm && myForm.invalid) {
      return;
    }

    this.isLoading = true;

    const successAlert: SweetAlertOptions = {
      icon: 'success',
      title: 'Success!',
      text: this.modulemodel._id > 0 ? 'User updated successfully!' : 'User created successfully!',
    };
    const errorAlert: SweetAlertOptions = {
      icon: 'error',
      title: 'Error!',
      text: '',
    };

    const completeFn = () => {
      this.isLoading = false;
    };

    const updateFn = () => {
    
      this.apiService.update(this.modulemodel, this.modulemodel._id).subscribe({
        next: () => {
          this.showAlert(successAlert);
          this.reloadEvent.emit(true);
        },
        error: (error) => {
          errorAlert.text = this.extractText(error.error);
          this.showAlert(errorAlert);
          this.isLoading = false;
        },
        complete: completeFn,
      });
    };

    const createFn = () => {




      this.apiService.create(this.modulemodel).subscribe({
        next: () => {
          this.showAlert(successAlert);
          this.reloadEvent.emit(true);
        },
        error: (error) => {
          errorAlert.text = this.extractText(error.error);
          this.showAlert(errorAlert);
          this.isLoading = false;
        },
        complete: completeFn,
      });
    };

    if (this.modulemodel._id > 0) {
      updateFn();
    } else {
      createFn();
    }
  }

  showAlert(swalOptions: SweetAlertOptions) {
    let style = swalOptions.icon?.toString() || 'success';
    if (swalOptions.icon === 'error') {
      style = 'danger';
    }
    this.swalOptions = Object.assign({
      buttonsStyling: false,
      confirmButtonText: "Ok, got it!",
      customClass: {
        confirmButton: "btn btn-" + style
      }
    }, swalOptions);
    this.cdr.detectChanges();
    this.noticeSwal.fire();
  }
  extractText(obj: any): string {
    var textArray: string[] = [];

    for (var key in obj) {
      if (typeof obj[key] === 'string') {
        // If the value is a string, add it to the 'textArray'
        textArray.push(obj[key]);
      } else if (typeof obj[key] === 'object') {
        // If the value is an object, recursively call the function and concatenate the results
        textArray = textArray.concat(this.extractText(obj[key]));
      }
    }

    // Use a Set to remove duplicates and convert back to an array
    var uniqueTextArray = Array.from(new Set(textArray));

    // Convert the uniqueTextArray to a single string with line breaks
    var text = uniqueTextArray.join('\n');

    return text;
  }
  ngOnDestroy(): void {
    this.reloadEvent.unsubscribe();
  }


}
