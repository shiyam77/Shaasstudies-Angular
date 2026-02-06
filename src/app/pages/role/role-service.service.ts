import { HttpClient, HttpEvent, HttpResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, map } from 'rxjs';
import { environment } from 'src/environments/environment';

export interface DataTablesResponse {
  count: any;
  data: any[];
  code: number;
  message: string
}


export interface permissions {
  name: string,
  api: string,
  read: Boolean,
  write: Boolean,
  delete: Boolean,
  update: Boolean,
  view: Boolean
};

export interface roleModel {
  id :number | null
  name: string;
  permissions: permissions[];
}


@Injectable({
  providedIn: 'root'
})
export class RoleServiceService {

  private getrole = `${environment.apiUrl}/roles`;
  private getByIDrole = `${environment.apiUrl}/api/role`;
  private addrole = `${environment.apiUrl}/roles`;
  private updaterole = `${environment.apiUrl}/api/role`;
  private deleterole = `${environment.apiUrl}/roles`;

  constructor(private http: HttpClient) { }

  get(dataTablesParameters: any): Observable<DataTablesResponse> {
    const url = `${this.getrole}`;
    return this.http.get<any>(url, { params: dataTablesParameters })
      .pipe(
        map((response: any) => {
          const httpResponse = response;
          if (httpResponse) {
            return {
              data: httpResponse.data,
              code: httpResponse.code,
              message: httpResponse.message,
              count: httpResponse.count,
            } as DataTablesResponse;
          } else {
            // Handle empty response scenario
            return { data: [], code: 0, count: 0, message: 'No data received' } as DataTablesResponse;
          }
        })
      );
  }

  getbyid(id: number): Observable<roleModel> {
    const url = `${this.getByIDrole}/${id}`;
    return this.http.get<roleModel>(url);
  }

  create(user: roleModel): Observable<roleModel> {
    return this.http.post<roleModel>(`${this.addrole}`, user);
  }

  update(user: any, id: number): Observable<roleModel> {
    const url = `${this.updaterole}/${id}`;
    return this.http.put<roleModel>(url, user);
  }

  delete(id: number): Observable<void> {
    const url = `${this.deleterole}/${id}`;
    return this.http.delete<void>(url);
  }
}

