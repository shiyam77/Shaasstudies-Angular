import { HttpClient, HttpEvent, HttpResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, map } from 'rxjs';
import { environment } from 'src/environments/environment';

export interface DataTablesResponse {
  total: any;
  data: any[];
  code: number;
  message: string
}


export interface modulesModel {
  _id :number 
  moduleName: string,
};

@Injectable({
  providedIn: 'root'
})



export class moduleservice {

  private getmodules  = `${environment.apiUrl}/modules`;
  private getByIDmodules  = `${environment.apiUrl}/modules`;
  private addmodules  = `${environment.apiUrl}/modules`;
  private updatemodules  = `${environment.apiUrl}/modules `;
  private deletemodules  = `${environment.apiUrl}/modules`;

  constructor(private http: HttpClient) { }

  get(dataTablesParameters: any): Observable<DataTablesResponse> {
    const url = `${this.getmodules}`;
    return this.http.get<any>(url, { params: dataTablesParameters })
      .pipe(
        map((response: any) => {
          const httpResponse = response;
          if (httpResponse) {
            return {
              data: httpResponse.data,
              code: httpResponse.status,
              message: httpResponse.message,
              total: httpResponse.total
              ,
            } as DataTablesResponse;
          } else {
            // Handle empty response scenario
            return { data: [], code: 0, total: 0, message: 'No data received' } as DataTablesResponse;
          }
        })
      );
  }

  


  getbyid(_id: number): Observable<modulesModel> {
    const url = `${this.getByIDmodules}/${_id}`;
    return this.http.get<modulesModel>(url);
  }

  create(user: modulesModel): Observable<modulesModel> {
    return this.http.post<modulesModel>(`${this.addmodules}`, user);
  }

  update(user: any, id: number): Observable<modulesModel> {
    const url = `${this.updatemodules}/${id}`;
    return this.http.put<modulesModel>(url, user);
  }

  delete(id: number): Observable<void> {
    const url = `${this.deletemodules}/${id}`;
    return this.http.delete<void>(url);
  }
}
