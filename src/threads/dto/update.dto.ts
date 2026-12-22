import { PartialType } from "@nestjs/mapped-types";
import { CreateThreadDto } from "./create.dto.js";

export class UpdateThreadsDto extends PartialType(CreateThreadDto) {}