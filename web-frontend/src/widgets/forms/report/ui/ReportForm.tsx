import { useFormWithQuery, Form } from "features/form";

import { Title, Entry, Button, Modal, SuccessComponent } from "shared/ui"




import { handleServerErrors } from "features/form";
import { reports } from "../model/report";


import { type ReportFormValues } from "../types/ReportFormValues.types";
import s from "./ReportForm.module.scss"
import { postData } from "shared/api";
import { useChatData } from "app/providers/chat-data-provider/ChatDataContext";
import { useState } from "react";




export const ReportForm: React.FC = () => {
	const reportSelect = Object.keys(reports).map(el => { return { value: el, label: reports[el as keyof typeof reports] } })
	const { chatData } = useChatData();
	const [isSuccess, setSuccess] = useState(false);

	const {
		values,
		errors,
		touched,
		isSubmitting,
		handleChange,
		handleBlur,
		handleSubmit,
		setFieldError
	} = useFormWithQuery<ReportFormValues>({
		mutationFn: async (data: ReportFormValues) => {
			return await postData("/api/complaints/create/", data);
		},

		initialValues: {
			accused_id: chatData.partnerUserId ? chatData.partnerUserId : 0,
			complaint_type: "SPAM",
			description: ""
		},
		validate: (values: ReportFormValues) => {
			const errors = {} as Partial<Record<keyof ReportFormValues, string>>;;
		
			// Валидация username
			if (!values.description.trim()) {
				errors.description = 'Опишите жалобу!';
			}
		
		
			return errors;
		},
		onSuccess: async () => {
			setSuccess(true)
		},
		onError: (error) => {
			handleServerErrors<ReportFormValues>(
				error,
				setFieldError
			)
		},
	});

	console.log(chatData)
	return (
		<Form onSubmit={handleSubmit} isLoading={isSubmitting} className={s.form}>
			<Title className={s.form__title}>Жалоба</Title>
			<Entry
				id="complaint_type"
				name="complaint_type"
				label="Укажите причину жалобы:"
				type="select"
				options={reportSelect}
				value={values.complaint_type}
				error={errors.complaint_type}
				touched={touched.complaint_type}
				onChange={handleChange}
				onBlur={handleBlur}
				required
			/>
			<Entry
				id="description"
				name="description"
				label="Опишите нарушение:"
				type="textarea"
				options={reportSelect}
				value={values.description}
				error={errors.description}
				touched={touched.description}
				onChange={handleChange}
				onBlur={handleBlur}
				required
			/>

			<Button typeButton="submit"
				disabled={isSubmitting}>
				{isSubmitting ? 'Загрузка...' : 'Отправить'}
			</Button>
			<Modal isOpen={isSuccess} onClose={() => setSuccess(false)}>
				<SuccessComponent message="Жалоба успешно отправлена!"/>
			</Modal>
		</Form>
	);
};
