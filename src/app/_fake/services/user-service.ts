import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { IRoleModel } from './role.service';

export interface DataTablesResponse {
    users: any;
    draw?: number;
    recordsTotal: number;
    recordsFiltered: number;
    data: any[];
    count:number
}

export interface IUserModel {
    _id: number;
    username?: string;
    email: string;
    password?: string;
    role?: string;

}

@Injectable({
    providedIn: 'root'
})
export class UserService {

    private apiUrl = 'https://preview.keenthemes.com/starterkit/metronic/laravel/api/v1/users';
    private apiserviceUrl = 'http://localhost:3000';
    // private apiUrl = 'http://127.0.0.1:8000/api/v1/users';

    constructor(private http: HttpClient) { }

    getUsers(dataTablesParameters: any): Observable<DataTablesResponse> {
        const url = `${this.apiserviceUrl}/users`;
        return this.http.get<DataTablesResponse>(url, { params: dataTablesParameters });
    }

    

    getUser(id: number): Observable<IUserModel> {
        const url = `${this.apiserviceUrl}/users/${id}`;
        return this.http.get<IUserModel>(url);
    }

    getRole(): Observable<any> {
        const url = `${this.apiserviceUrl}/roles`;
        return this.http.get<IUserModel>(url);
    }

    createUser(user: IUserModel): Observable<IUserModel> {
        const url = `${this.apiserviceUrl}/users`;
        return this.http.post<IUserModel>(url, user);
    }

    updateUser(id: number, user: IUserModel): Observable<IUserModel> {
        const url = `${this.apiserviceUrl}/users/${id}`;
        return this.http.put<IUserModel>(url, user);
    }

    deleteUser(id: number): Observable<void> {
        const url = `${this.apiserviceUrl}/users/${id}`;
        return this.http.delete<void>(url);
    }
}