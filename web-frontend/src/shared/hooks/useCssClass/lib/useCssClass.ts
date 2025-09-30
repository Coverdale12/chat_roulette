import {convertToClass} from "./convertToClass";
import type { classListType } from "../types/classList";

const useCssClass = (classList: classListType) => convertToClass(classList)

export default useCssClass

