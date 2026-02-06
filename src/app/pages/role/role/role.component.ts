import { ChangeDetectorRef, Component, EventEmitter, OnDestroy, OnInit, Output, ViewChild } from '@angular/core';
import { SharedModule } from "../../../_metronic/shared/shared.module";
import { CrudModule } from "../../../modules/crud/crud.module";
import { SwalComponent, SweetAlert2Module } from '@sweetalert2/ngx-sweetalert2';
import { SweetAlertOptions } from 'sweetalert2';
import { CommonModule } from '@angular/common';
import { FormsModule, NgForm, ReactiveFormsModule } from '@angular/forms';
import { NgbCollapseModule, NgbDropdownModule, NgbModalModule, NgbNavModule, NgbTooltipModule } from '@ng-bootstrap/ng-bootstrap';
import { RoleServiceService, roleModel } from '../role-service.service';
import { Observable } from 'rxjs';
import * as _ from 'lodash';
@Component({
    selector: 'app-role',
    standalone: true,
    templateUrl: './role.component.html',
    styleUrl: './role.component.scss',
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
      NgbModalModule
    ]
})
export class RoleComponent implements OnInit, OnDestroy{
  reloadEvent: EventEmitter<boolean> = new EventEmitter();
  datatableConfig: DataTables.Settings = {};
  isCollapsed1 = false;
  @ViewChild('noticeSwal')
  noticeSwal!: SwalComponent;
  swalOptions: SweetAlertOptions = {};
  roledata: Observable<roleModel>;

  rolemodel: roleModel = {
    id :0 ,
    name: '',
    permissions : [{
      name: '',
      api: '',
      read: false,
      write: false,
      delete: false,
      update: false,
      view: false
    }]
  }

  
  isLoading = false;
  @Output() pageChange: EventEmitter<number> = new EventEmitter<number>();
  pageSize: number = 10;
  currentPage = 0;
  constructor(
    private cdr: ChangeDetectorRef,
    private apiService:RoleServiceService
  ) { }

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
          this.cdr.detectChanges();
          this.pageChange.emit(this.currentPage);
          callback({
            draw: dataTablesParameters.draw,
            recordsTotal: resp.count,
            recordsFiltered: resp.count,
            data: resp.data,
            start: this.currentPage,
            page: this.currentPage,
            size: this.pageSize,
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
          title: 'roleName',
          data: 'name',
          render: (data: any, type: any, full: any) => `<a href="javascript:;" data-action="view" data-id="${full.id}" class="text-gray-800 text-hover-primary mb-1">${data}</a>`
        }
      ]
    }
  }

  create() {
    this.rolemodel = {
      id :null ,
      name: '',
      permissions:[{
      name: '',
      api: '',
      read: false,
      write: false,
      delete: false,
      update: false,
      view: false
      }]
    };
  }


  delete(id: number) {
    this.apiService.delete(id).subscribe(() => {
      this.reloadEvent.emit(true);
    });
  }

  // edit(id: number) {
  //   this.roledata = this.apiService.getbyid(id);
  //   this.roledata.subscribe((user: any) => {
  //     console.log(" user?.data?.visit?.visitDate", user?.data?.visit?.visitDate)
  //     this.rolemodel.id = user.data.id;
  //     this.rolemodel.roleName = user.data.roleName;
  //   });
  // }

  
  onSubmit(event: Event, myForm: NgForm) {
    console.log(this.rolemodel)
    event.preventDefault(); // Prevent default form submission
    if (myForm && myForm.invalid) {
      return;
    }

    this.isLoading = true;

    const successAlert: SweetAlertOptions = {
      icon: 'success',
      title: 'Success!',
      // text: this.rolemodel.id > 0 ? 'User updated successfully!' : 'User created successfully!',
      text:  'Role created successfully!',
    };
    const errorAlert: SweetAlertOptions = {
      icon: 'error',
      title: 'Error!',
      text: '',
    };

    const completeFn = () => {
      this.isLoading = false;
    };
      this.apiService.create(this.rolemodel).subscribe({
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

  ngOnDestroy(): void {
    this.reloadEvent.unsubscribe();
  }
}
