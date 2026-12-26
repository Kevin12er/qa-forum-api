import { Injectable, NestInterceptor, ExecutionContext, CallHandler } from "@nestjs/common";
import { Observable, map } from "rxjs";
import { Reflector } from "@nestjs/core";
import { RESPONSE_MESSAGE_KEY } from "../decorators/response-message.decorator.js";


export interface ApiResponse<T> {
    success: boolean;
    message: string;
    data: T;
    timestamp: string;
};

@Injectable()
export class TransformResponseInterceptor<T> implements NestInterceptor<T, ApiResponse<T>> 
{
    constructor(private readonly reflector: Reflector) {}
    intercept(
        context: ExecutionContext,
        next: CallHandler
    ): Observable<ApiResponse<T>> {
        const message = this.reflector.get<string>(
            RESPONSE_MESSAGE_KEY,
            context.getHandler()
        );


        return next.handle().pipe(
            map((data: T) => ({
                success: true,
                message: message ?? "Request Berhasil",
                data,
                timestamp: new Date().toISOString(),
            })),
        );
    }
}