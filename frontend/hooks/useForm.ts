import SubmitButton from '@/components/SubmitButton'
import TextField from '@/components/TextField'

import { createFormHook, createFormHookContexts } from '@tanstack/react-form'

const { fieldContext, formContext } = createFormHookContexts()

const { useAppForm: useForm } = createFormHook({
	fieldComponents: {
		TextField
	},
	formComponents: {
		SubmitButton
	},
	fieldContext,
	formContext
})

export default useForm
