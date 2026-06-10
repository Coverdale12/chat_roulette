import {convertToClass} from "../lib/convert-to-class";
import type { classListType } from "../types/class-list.types";

const useCssClass = (classList: classListType) => convertToClass(classList)

export default useCssClass

