import { HttpClient, HttpEvent, HttpParams, HttpResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, map, switchMap, throwError } from 'rxjs';
import { AuthService } from 'src/app/modules/auth/services/auth.service';
import { environment } from 'src/environments/environment';

export interface DataTablesResponse {
  total: any;
  data: any[];
  code: number;
  message: string
}

export interface questions{
  content: string,
  options: [string],
  answer :number | null,
  correctAnswer:string,
  marks:number | null,
}

export interface quizzModel {
  _id :number | null
  title: string,
  description: string,
  startTime: string,
  endTime: string,
  duration: number | null,
  createdBy: string,
  questions: questions[]
};

@Injectable({
  providedIn: 'root'
})



export class QuestionserviceService {

  private getQuizz  = `${environment.apiUrl}/quizzes`;
  private getByIDQuizz  = `${environment.apiUrl}/quizzes`;
  private addQuizz  = `${environment.apiUrl}/quizzes`;
  private updateQuizz  = `${environment.apiUrl}/Quizz `;
  private deleteQuizz  = `${environment.apiUrl}/quizzes`;
  private getsubmissions  = `${environment.apiUrl}/submissions`;
  public gettodayQuizz  = `${environment.apiUrl}/todayquizzes`;
  public postQuizz = `${environment.apiUrl}/quizzes`;
  private getposted  = `${environment.apiUrl}/quizzes/posted`;
  
  
  constructor(private http: HttpClient, private authService: AuthService) {}


  get(dataTablesParameters: any): Observable<DataTablesResponse> {
    const url = `${this.getQuizz}`;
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
  
  postQuiz(id: string) {
    const url = `${this.postQuizz}/${id}/post`;
    return this.http.post(url, {});
  }


  getTodayQuizz(): Observable<DataTablesResponse> {
    const url = `${this.getposted}`;
    return this.http.get<any>(url)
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
   



  
  getsubmissionsdata(dataTablesParameters: any): Observable<DataTablesResponse> {
    let currentUser = this.authService.currentrole$;
    let httpParams = new HttpParams();

    Object.keys(dataTablesParameters).forEach(key => {
      httpParams = httpParams.append(key, dataTablesParameters[key]);
    });
    return this.authService.currentrole$.pipe(
      switchMap(role => {
        if (role === 'STUDENT') {
            const userID = localStorage.getItem('user_id')
            const url = `${this.getsubmissions}`;
            return this.http.get<any>(`${url}/${userID}`, { params: httpParams });
        }else{
          const url = `${this.getsubmissions}`;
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
       return throwError('Invalid role or user not logged in');
      })
    );

   
  }

  getbyid(id: number): Observable<quizzModel> {
    const url = `${this.getByIDQuizz}/${id}`;
    return this.http.get<quizzModel>(url);
  }

  create(user: quizzModel): Observable<quizzModel> {
    return this.http.post<quizzModel>(`${this.addQuizz}`, user);
  }

  update(user: any, id: number): Observable<quizzModel> {
    const url = `${this.updateQuizz}/${id}`;
    return this.http.put<quizzModel>(url, user);
  }

  delete(id: number): Observable<void> {
    const url = `${this.deleteQuizz}/${id}`;
    return this.http.delete<void>(url);
  }
}
